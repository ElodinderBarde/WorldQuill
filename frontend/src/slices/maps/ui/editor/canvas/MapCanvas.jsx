import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Circle, Group, Image as KImage, Layer, Line, Rect, Stage, Transformer } from 'react-konva';

import { newId } from '../../../framework/newId.js';
import { patchTile, patternTile, TILE_PIXELS } from '../../../framework/canvas/patternCanvas.js';
import {
    caveLayerFor, CLOSE_DISTANCE_PIXELS, createArea, createNote, createPath, createStroke, MIN_AREA_POINTS, MIN_PATH_POINTS,
    cliffLayerFor, moveElement, noLayerMessage, snapPoint, snapStampCenter, STROKE_POINT_STEP, targetLayerFor,
} from '../../../usecase/editorTools.js';
import {
    caveOf, caveRings, createCave, createRoughArea, ROUGH_MODE, ROUGH_POINT_STEP, roughStrokeWidth, terrainRings, withCaveRings,
} from '../../../usecase/roughBrush.js';
import { cliffTileAssets, createCliffPath } from '../../../usecase/cliffPath.js';
import { withGroupMembers } from '../../../usecase/groups.js';
import { addElements, changeElements, deleteElements } from '../../../usecase/history.js';
import { isEditable, layerOpacity } from '../../../usecase/levels.js';
import { BRUSH_MODE, drawingGroups, ELEMENT_TYPE, LAYER_KIND, usedAssetIds } from '../../../usecase/mapDocument.js';
import { PATCH_REPEAT } from '../../../usecase/patterns/backgroundPatterns.js';
import { handleAngle, rotateElement, rotateSelection, selectionBounds } from '../../../usecase/rotation.js';
import { DRAW_SHAPE, shapeOutline } from '../../../usecase/shapes.js';
import { createRandom, randomSeed } from '../../../usecase/generation/random.js';
import { elementParts } from '../../../usecase/shapes.js';
import { nearbyFootprints, presetAssets, scatterDab, stampBrushPreset } from '../../../usecase/stampBrush.js';
import { createStamp, isStretchable, normalizeRotation, scaledStamp } from '../../../usecase/stamps.js';
import { bounds } from '../../../usecase/strokes.js';
import { BACKGROUND_KEY, MAP_PICTURE, pictureLayersOf, pictureRatio } from '../../../usecase/mapPicture.js';
import { TOOL } from '../../../usecase/useMapEditor.js';
import ElementNode from './ElementNode.jsx';
import GridShape from './GridShape.jsx';
import { useAssetImages } from './useAssetImages.js';

export const ASSET_DRAG_TYPE = 'application/x-realmquill-map-asset';
const NO_SELECTION = new Set();
const pictureGroupId = (key) => `mm-picture-${key}`;

/** Picture of the map area of the stage (exactly the map, whatever the zoom). view: { x, y, scale } of the stage. */
function mapAreaPicture(stage, view, size, picture) {
    const width = size.widthM * view.scale;
    const height = size.heightM * view.scale;
    return stage.toBlob({
        x: view.x, y: view.y, width, height, pixelRatio: pictureRatio(picture, width, height),
        mimeType: picture.mimeType, quality: picture.quality,
    });
}
const PATCH_PIXELS = 64;
const MIN_SCALE = 0.02;
/** Zooming out stops when the longer map side is this many screen pixels; large maps (world) go below MIN_SCALE. */
const MIN_MAP_PIXELS = 200;
const MAX_SCALE = 400;
const WHEEL_ZOOM = 1.12;
const MIDDLE_BUTTON = 1;
const FIT_MARGIN = 0.92;
const DRAW_COLOR = '#4da3ff';
/** Draft of the rock brush (not an element type). */
const ROUGH_DRAFT = 'ROUGH';
const VIEW_REST_MILLIS = 200;
/** A dragged shape smaller than this (screen pixels) counts as a click and is dropped. */
const MIN_SHAPE_PIXELS = 4;
/** The stamp brush scatters again after the pointer moved this share of the brush radius. */
const DAB_STEP = 0.5;
const CORNER_ANCHORS = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];
const STRETCH_ANCHORS = [...CORNER_ANCHORS, 'top-center', 'bottom-center', 'middle-left', 'middle-right'];
const HALF_TURN = 180;
/** Distance of the rotate handle above the selection, in screen pixels. */
const HANDLE_GAP_PIXELS = 28;
const HANDLE_RADIUS_PIXELS = 7;

const aspectOfImage = (image) => (image ? (image.naturalWidth || image.width) / (image.naturalHeight || image.height) : null);

/** View that shows the whole map in the given area. */
export function fitView(size, width, height) {
    const scale = Math.min(width / size.widthM, height / size.heightM) * FIT_MARGIN;
    return { scale, x: (width - size.widthM * scale) / 2, y: (height - size.heightM * scale) / 2 };
}

/** Zoom inside the limits; the lower limit shrinks with the map size, so a world map can still be seen whole. */
export const clampScale = (scale, size) => Math.min(MAX_SCALE, Math.max(Math.min(MIN_SCALE, MIN_MAP_PIXELS / Math.max(size.widthM, size.heightM)), scale));

/**
 * The drawing surface: background, layers by level, grid, tools (select, stamp, path, area, brush, note, hand).
 * view = { scale (screen pixels per meter), x, y (screen position of the map origin) }.
 */
export default function MapCanvas({
    editor, assetsById, libraryLoaded, toolSettings, armedAsset, view, setView, onCursor, onMessage, spaceDown, onStageSize,
}) {
    const { document, readOnly, tool, selection, setSelection, run, snapGrid: grid, cellGrid } = editor;
    const containerRef = useRef(null);
    const stageRef = useRef(null);
    const overlayLayerRef = useRef(null);
    const transformerRef = useRef(null);
    const [stageSize, setStageSize] = useState({ width: 800, height: 600 });
    const [cursor, setCursor] = useState(null);
    // Drawing in progress. Click polygon or freehand: { type, points }. Dragged shape: { type, shape, start, end, square }.
    const [draft, setDraft] = useState(null);
    const polygonDraft = draft && !draft.shape && draft.type !== ELEMENT_TYPE.STROKE && draft.type !== ROUGH_DRAFT;
    const [band, setBand] = useState(null); // rubber band selection in screen pixels
    const panRef = useRef(null);
    const dragRef = useRef(null);
    // While the view moves, the hit graph is not redrawn (half of the drawing work); it follows when the view rests.
    const [viewMoving, setViewMoving] = useState(false);
    const restTimer = useRef(null);
    const viewMoved = () => {
        setViewMoving(true);
        clearTimeout(restTimer.current);
        restTimer.current = setTimeout(() => setViewMoving(false), VIEW_REST_MILLIS);
    };
    // Konva nodes by element id; the nodes register themselves (a tree search per element is too slow).
    const nodesRef = useRef(new Map());
    const nodeOf = (id) => nodesRef.current.get(id);
    const viewRef = useRef(view);
    viewRef.current = view;

    // Size of the stage follows the container.
    useLayoutEffect(() => {
        const element = containerRef.current;
        const observer = new ResizeObserver(([entry]) => {
            const size = { width: Math.floor(entry.contentRect.width), height: Math.floor(entry.contentRect.height) };
            setStageSize(size);
            onStageSize?.(size);
        });
        observer.observe(element);
        return () => observer.disconnect();
    }, [onStageSize]);

    // Stamps of the stamp brush preset (only while the tool is active).
    const brushPreset = stampBrushPreset(toolSettings.stampBrush.presetId);
    const brushCandidates = useMemo(
        () => (tool === TOOL.STAMP_BRUSH ? presetAssets(brushPreset, [...assetsById.values()]) : []),
        [tool, brushPreset, assetsById],
    );

    // Cliff mode of the rock brush: the chosen straight cliff, else the first one of the library.
    const cliffAssetId = useMemo(
        () => toolSettings.rough.cliffAssetId ?? cliffTileAssets([...assetsById.values()])[0]?.id ?? null,
        [toolSettings.rough.cliffAssetId, assetsById],
    );
    // Pictures: stamps, textures and brush tips of the map, plus the armed asset, the brush of the tool and the stamps
    // of the stamp brush.
    const neededAssets = useMemo(() => {
        const ids = new Set(usedAssetIds(document));
        if (armedAsset) ids.add(armedAsset.id);
        if (toolSettings.brush.assetId != null) ids.add(toolSettings.brush.assetId);
        if (toolSettings.areaFill.textureAssetId != null) ids.add(toolSettings.areaFill.textureAssetId);
        brushCandidates.forEach((asset) => ids.add(asset.id));
        if (cliffAssetId != null) ids.add(cliffAssetId);
        return [...ids].map((id) => assetsById.get(id)).filter(Boolean);
    }, [document, armedAsset, toolSettings, assetsById, brushCandidates, cliffAssetId]);
    const { imageOf, settled } = useAssetImages(neededAssets);
    // Before the library answered, neededAssets is empty: that must not count as "all pictures loaded".
    const picturesLoaded = libraryLoaded && neededAssets.every(settled);
    const { setPicturesLoaded } = editor;
    useEffect(() => setPicturesLoaded(picturesLoaded), [picturesLoaded, setPicturesLoaded]);

    // Layer pictures: the canvas draws every picture layer fully visible (whatever the level and eye settings of
    // the editor), then takes one picture per layer with all other layers hidden.
    const [renderingLayers, setRenderingLayers] = useState(false);
    const renderingCommitted = useRef(null);
    useEffect(() => {
        if (renderingLayers && renderingCommitted.current) {
            renderingCommitted.current();
            renderingCommitted.current = null;
        }
    }, [renderingLayers]);

    useEffect(() => {
        editor.layerPictureProvider.current = async () => {
            await new Promise((resolve) => {
                renderingCommitted.current = resolve;
                setRenderingLayers(true);
            });
            const stage = stageRef.current;
            const overlay = overlayLayerRef.current;
            const groups = stage.find('.mm-picture-layer');
            const pictures = [];
            overlay.visible(false);
            try {
                for (const layer of pictureLayersOf(document)) {
                    groups.forEach((group) => group.visible(group.id() === pictureGroupId(layer.key)));
                    pictures.push({ ...layer, blob: await mapAreaPicture(stage, viewRef.current, document.size, MAP_PICTURE.LAYER) });
                }
                return pictures;
            } finally {
                groups.forEach((group) => group.visible(true));
                overlay.visible(true);
                setRenderingLayers(false);
            }
        };
    }, [editor.layerPictureProvider, document]);

    // Picture of the whole map for the list (autosave calls it).
    useEffect(() => {
        editor.previewProvider.current = async (picture = MAP_PICTURE.PREVIEW) => {
            const stage = stageRef.current;
            const overlay = overlayLayerRef.current;
            if (!stage || !overlay) return null;
            // The map may use several canvases (blend layers); the stage picture holds all of them. The overlay
            // (draft, transformer) does not belong to the preview.
            overlay.visible(false);
            try {
                return await mapAreaPicture(stage, viewRef.current, document.size, picture);
            } finally {
                overlay.visible(true);
            }
        };
    }, [editor.previewProvider, document.size]);


    // Leaving a drawing tool drops the unfinished drawing.
    useEffect(() => setDraft(null), [tool]);

    const pointer = () => stageRef.current.getRelativePointerPosition();
    const snapping = (event) => grid && !event?.evt?.altKey;

    const visibleView = {
        x: -view.x / view.scale,
        y: -view.y / view.scale,
        width: stageSize.width / view.scale,
        height: stageSize.height / view.scale,
    };

    const addToLayer = useCallback((element, label) => {
        const layer = targetLayerFor(document, element.type);
        if (!layer) {
            onMessage(noLayerMessage(element.type));
            return false;
        }
        run(addElements(layer.id, [element], label));
        setSelection([element.id]);
        return true;
    }, [document, run, setSelection, onMessage]);

    const placeStamp = useCallback((asset, x, y, event) => {
        const image = imageOf(asset);
        const aspect = image ? (image.naturalWidth || image.width) / (image.naturalHeight || image.height) : null;
        const position = snapping(event) ? snapStampCenter(grid, asset, x, y) : { x, y };
        addToLayer(createStamp({ id: newId(), asset, ...position, cellMeters: cellGrid?.cellM, aspect }), `${asset.name} setzen`);
    }, [imageOf, grid, cellGrid, addToLayer]);

    // Stamp brush: one drag scatters stamps into a draft (drawn in the overlay); releasing adds them as one undo step.
    const [scattered, setScattered] = useState(null);
    const scatterRef = useRef(null);

    const scatterAt = (x, y) => {
        const stroke = scatterRef.current;
        const settings = toolSettings.stampBrush;
        const reach = settings.radiusM;
        const occupied = [
            ...nearbyFootprints(stroke.existing, stroke.assetIds, x, y, reach),
            ...nearbyFootprints(stroke.stamps, stroke.assetIds, x, y, reach),
        ];
        const added = scatterDab({
            center: { x, y }, settings, preset: brushPreset, candidates: brushCandidates, occupied,
            aspectOf: (asset) => aspectOfImage(imageOf(asset)), random: stroke.random, newId,
            inside: (px, py) => px >= 0 && py >= 0 && px <= document.size.widthM && py <= document.size.heightM,
        });
        stroke.last = { x, y };
        if (added.length === 0) return;
        stroke.stamps = [...stroke.stamps, ...added];
        setScattered(stroke.stamps);
    };

    const startScatter = (x, y) => {
        if (brushCandidates.length === 0) {
            onMessage(`Keine passenden Stempel für «${brushPreset.label}» in der Bibliothek.`);
            return;
        }
        if (!targetLayerFor(document, ELEMENT_TYPE.STAMP)) {
            onMessage(noLayerMessage(ELEMENT_TYPE.STAMP));
            return;
        }
        scatterRef.current = {
            random: createRandom(randomSeed()),
            assetIds: new Set(brushCandidates.map((asset) => asset.id)),
            existing: document.layers.flatMap((layer) => layer.elements),
            stamps: [],
            last: null,
        };
        scatterAt(x, y);
    };

    const moveScatter = (x, y) => {
        const { last } = scatterRef.current;
        if (!last || Math.hypot(x - last.x, y - last.y) >= toolSettings.stampBrush.radiusM * DAB_STEP) scatterAt(x, y);
    };

    const finishScatter = () => {
        const stroke = scatterRef.current;
        scatterRef.current = null;
        setScattered(null);
        if (!stroke || stroke.stamps.length === 0) return;
        const layer = targetLayerFor(document, ELEMENT_TYPE.STAMP);
        if (layer) run(addElements(layer.id, stroke.stamps, `${brushPreset.label}: ${stroke.stamps.length} Stempel`));
    };

    // Finishing paths and areas.
    const finishDraft = useCallback((closed = false) => {
        if (!draft) return;
        const { type, points } = draft;
        setDraft(null);
        if (type === ELEMENT_TYPE.AREA && points.length >= MIN_AREA_POINTS * 2) {
            addToLayer(createArea(newId(), points, toolSettings), 'Fläche zeichnen');
        } else if (type === ELEMENT_TYPE.PATH && points.length >= MIN_PATH_POINTS * 2) {
            addToLayer(createPath(newId(), points, toolSettings, closed), 'Pfad zeichnen');
        }
    }, [draft, toolSettings, addToLayer]);

    // Enter, Escape and Backspace belong to the drawing while one is open (capture: before the page shortcuts).
    useEffect(() => {
        if (!polygonDraft) return undefined;
        const onKey = (event) => {
            if (event.key === 'Enter') finishDraft(false);
            else if (event.key === 'Escape') setDraft(null);
            else if (event.key === 'Backspace') setDraft((current) => (current.points.length > 2 ? { ...current, points: current.points.slice(0, -2) } : null));
            else return;
            event.preventDefault();
            event.stopImmediatePropagation();
        };
        window.addEventListener('keydown', onKey, true);
        return () => window.removeEventListener('keydown', onKey, true);
    }, [draft, polygonDraft, finishDraft]);

    // Zoom with the wheel, around the mouse pointer.
    const onWheel = (event) => {
        event.evt.preventDefault();
        const stage = stageRef.current;
        const screen = stage.getPointerPosition();
        const factor = event.evt.deltaY < 0 ? WHEEL_ZOOM : 1 / WHEEL_ZOOM;
        const scale = clampScale(view.scale * factor, document.size);
        const world = { x: (screen.x - view.x) / view.scale, y: (screen.y - view.y) / view.scale };
        setView({ scale, x: screen.x - world.x * scale, y: screen.y - world.y * scale });
        viewMoved();
    };

    const panActive = tool === TOOL.HAND || spaceDown;

    // Pointer events: mouse, pen and finger (mouse events come from a finger only for a tap, never while dragging).
    const onPointerDown = (event) => {
        const button = event.evt.button;
        if (button === MIDDLE_BUTTON || (button === 0 && panActive)) {
            event.evt.preventDefault();
            panRef.current = { startX: event.evt.clientX, startY: event.evt.clientY, view };
            return;
        }
        if (button !== 0) return;
        const onEmpty = event.target === stageRef.current;
        const { x, y } = pointer();
        if (tool === TOOL.SELECT) {
            if (onEmpty) {
                const screen = stageRef.current.getPointerPosition();
                setBand({ x0: screen.x, y0: screen.y, x1: screen.x, y1: screen.y, add: event.evt.shiftKey });
                if (!event.evt.shiftKey) setSelection([]);
            }
            return;
        }
        if (readOnly) return;
        if (tool === TOOL.STAMP && armedAsset) placeStamp(armedAsset, x, y, event);
        else if (tool === TOOL.NOTE) addToLayer(createNote(newId(), x, y, toolSettings.noteColor), 'Notiz setzen');
        else if (tool === TOOL.BRUSH) startBrush(x, y, event);
        else if (tool === TOOL.STAMP_BRUSH) startScatter(x, y);
        else if (tool === TOOL.ROUGH) setDraft({ type: ROUGH_DRAFT, points: [x, y] });
        else if (tool === TOOL.AREA && toolSettings.areaShape !== DRAW_SHAPE.FREE && !draft) startShape(ELEMENT_TYPE.AREA, toolSettings.areaShape, x, y, event);
        else if (tool === TOOL.PATH || tool === TOOL.AREA) addDraftPoint(x, y, event);
    };

    // Ctrl while pressing draws a straight line; otherwise the chosen shape, or freehand.
    const startBrush = (x, y, event) => {
        const shape = event.evt.ctrlKey ? DRAW_SHAPE.LINE : toolSettings.brushShape;
        if (shape === DRAW_SHAPE.FREE) setDraft({ type: ELEMENT_TYPE.STROKE, points: [x, y] });
        else startShape(ELEMENT_TYPE.STROKE, shape, x, y, event);
    };

    const startShape = (type, shape, x, y, event) => {
        const point = snapping(event) ? snapPoint(grid, x, y) : { x, y };
        setDraft({ type, shape, start: point, end: point, square: event.evt.shiftKey });
    };

    const finishShape = () => {
        const { type, shape, start, end, square } = draft;
        setDraft(null);
        if (Math.hypot(end.x - start.x, end.y - start.y) * view.scale < MIN_SHAPE_PIXELS) return;
        const outline = shapeOutline(shape, start, end, square);
        if (type === ELEMENT_TYPE.AREA) addToLayer(createArea(newId(), outline.points, toolSettings), 'Fläche zeichnen');
        else addToLayer(createStroke(newId(), outline.points, toolSettings.brush, outline.closed), 'Malen');
    };

    // Cliff mode of the rock brush: the stroke becomes a cliff path (high side left of the drawing direction).
    const finishCliff = (points, brush) => {
        const layer = cliffLayerFor(document);
        if (!layer) {
            onMessage(noLayerMessage(ELEMENT_TYPE.PATH));
            return;
        }
        if (cliffAssetId == null) {
            onMessage('Die Bibliothek hat keine gerade Klippe («Klippe gerade»).');
            return;
        }
        const cliff = createCliffPath(newId(), points, { assetId: cliffAssetId, widthM: roughStrokeWidth(brush) });
        if (cliff) run(addElements(layer.id, [cliff], 'Klippe zeichnen'));
    };

    // Rock brush: cave mode changes the one cave of the layer (or creates it), terrain mode adds a rough area.
    const finishRough = () => {
        const { points } = draft;
        setDraft(null);
        const brush = toolSettings.rough;
        if (brush.mode === ROUGH_MODE.CLIFF) {
            finishCliff(points, brush);
            return;
        }
        const seed = randomSeed();
        // Not selected afterwards: the panel keeps the brush options for the next stroke.
        const layer = brush.mode === ROUGH_MODE.TERRAIN ? targetLayerFor(document, ELEMENT_TYPE.AREA) : caveLayerFor(document);
        if (!layer) {
            onMessage(noLayerMessage(ELEMENT_TYPE.AREA));
            return;
        }
        if (brush.mode === ROUGH_MODE.TERRAIN) {
            const rings = terrainRings(points, brush, seed);
            if (rings.length > 0) run(addElements(layer.id, [createRoughArea(newId(), rings, toolSettings)], 'Gelände malen'));
            return;
        }
        const cave = caveOf(layer);
        const label = brush.erase ? 'Höhle verkleinern' : 'Höhle malen';
        const rings = caveRings(cave ? elementParts(cave) : [], points, brush, seed);
        if (cave) {
            const changed = withCaveRings(cave, rings);
            run(changed ? changeElements([cave], [changed], label) : deleteElements([cave.id], label));
        } else if (!brush.erase && rings.length > 0) {
            run(addElements(layer.id, [createCave(newId(), rings)], label));
        }
    };

    const addDraftPoint = (x, y, event) => {
        const point = snapping(event) ? snapPoint(grid, x, y) : { x, y };
        const type = tool === TOOL.AREA ? ELEMENT_TYPE.AREA : ELEMENT_TYPE.PATH;
        if (!draft) {
            setDraft({ type, points: [point.x, point.y] });
            return;
        }
        const { points } = draft;
        const closeDistance = CLOSE_DISTANCE_PIXELS / view.scale;
        const nearFirst = Math.hypot(point.x - points[0], point.y - points[1]) < closeDistance;
        if (nearFirst && points.length >= MIN_AREA_POINTS * 2) {
            finishDraft(true);
            return;
        }
        const last = points.length - 2;
        if (Math.hypot(point.x - points[last], point.y - points[last + 1]) < closeDistance / 2) return;
        setDraft({ ...draft, points: [...points, point.x, point.y] });
    };

    const onPointerMove = (event) => {
        if (panRef.current) {
            const pan = panRef.current;
            setView({ ...pan.view, x: pan.view.x + event.evt.clientX - pan.startX, y: pan.view.y + event.evt.clientY - pan.startY });
            viewMoved();
            return;
        }
        const position = pointer();
        if (!position) return;
        setCursor(position);
        onCursor(position);
        if (band) {
            const screen = stageRef.current.getPointerPosition();
            setBand({ ...band, x1: screen.x, y1: screen.y });
        }
        if (scatterRef.current) moveScatter(position.x, position.y);
        if (draft?.shape) {
            const end = snapping(event) ? snapPoint(grid, position.x, position.y) : position;
            setDraft({ ...draft, end, square: event.evt.shiftKey });
        } else if (draft?.type === ELEMENT_TYPE.STROKE || draft?.type === ROUGH_DRAFT) {
            const { points } = draft;
            const last = points.length - 2;
            const step = draft.type === ROUGH_DRAFT ? roughStrokeWidth(toolSettings.rough) * ROUGH_POINT_STEP : toolSettings.brush.sizeM * STROKE_POINT_STEP;
            if (Math.hypot(position.x - points[last], position.y - points[last + 1]) >= step) {
                setDraft({ ...draft, points: [...points, position.x, position.y] });
            }
        }
    };

    const onPointerUp = () => {
        panRef.current = null;
        finishScatter();
        if (band) {
            selectInBand(band);
            setBand(null);
        }
        if (draft?.shape) {
            finishShape();
        } else if (draft?.type === ROUGH_DRAFT) {
            finishRough();
        } else if (draft?.type === ELEMENT_TYPE.STROKE) {
            if (!toolSettings.brush.assetId && toolSettings.brush.mode === 'TIP') {
                onMessage('Wähle zuerst in der Bibliothek unter «Pinsel» eine Spitze. Bis dahin malt der Pinsel als Linie.');
            }
            addToLayer(createStroke(newId(), draft.points, toolSettings.brush), 'Malen');
            setDraft(null);
        }
    };

    // Custom shapes (areas, strokes, textured roads) report no size to Konva: their box comes from their points.
    const screenBounds = (element) => {
        const box = bounds(elementParts(element).flat());
        return { x: box.x * view.scale + view.x, y: box.y * view.scale + view.y, width: box.width * view.scale, height: box.height * view.scale };
    };

    const selectInBand = (current) => {
        const box = {
            x: Math.min(current.x0, current.x1), y: Math.min(current.y0, current.y1),
            width: Math.abs(current.x1 - current.x0), height: Math.abs(current.y1 - current.y0),
        };
        if (box.width < 3 && box.height < 3) return;
        const hits = document.layers
            .filter((layer) => isEditable(layer, document.levels))
            .flatMap((layer) => layer.elements)
            .filter((element) => {
                const node = nodeOf(element.id);
                if (!node) return false;
                const rect = element.points ? screenBounds(element) : node.getClientRect();
                return rect.x < box.x + box.width && rect.x + rect.width > box.x && rect.y < box.y + box.height && rect.y + rect.height > box.y;
            })
            .map((element) => element.id);
        const withGroups = withGroupMembers(document, hits);
        setSelection((previous) => (current.add ? [...new Set([...previous, ...withGroups])] : withGroups));
    };

    // Konva reports two clicks within 400 ms as double click, even at different places. Only the browser's own
    // double click (same place, detail = 2) finishes, so fast clicking still sets points.
    const onDoubleClick = (event) => {
        if (polygonDraft && event.evt.detail >= 2) finishDraft(false);
    };
    const onDoubleTap = () => {
        if (polygonDraft) finishDraft(false);
    };

    // Element events: select on press (a group as a whole, Alt: only the element), move the whole selection by dragging.
    const elementPress = (element, event) => {
        if (tool !== TOOL.SELECT || event.evt.button !== 0 || panActive) return;
        event.cancelBubble = true;
        const picked = event.evt.altKey ? [element.id] : withGroupMembers(document, [element.id]);
        if (event.evt.shiftKey) {
            setSelection((current) => (current.includes(element.id)
                ? current.filter((id) => !picked.includes(id))
                : [...new Set([...current, ...picked])]));
        } else if (!selection.includes(element.id)) {
            setSelection(picked);
        }
    };

    const dragStart = (element) => {
        const ids = selection.includes(element.id) ? selection : [element.id];
        dragRef.current = {
            ids,
            starts: new Map(ids.map((id) => {
                const node = nodeOf(id);
                return [id, node ? node.position() : { x: 0, y: 0 }];
            })),
            leader: element.id,
        };
    };

    const dragMove = (element, event) => {
        const drag = dragRef.current;
        if (!drag) return;
        const start = drag.starts.get(element.id);
        const dx = event.target.x() - start.x;
        const dy = event.target.y() - start.y;
        drag.ids.filter((id) => id !== element.id).forEach((id) => {
            const node = nodeOf(id);
            const other = drag.starts.get(id);
            node?.position({ x: other.x + dx, y: other.y + dy });
        });
    };

    const dragEnd = (element, event) => {
        const drag = dragRef.current;
        dragRef.current = null;
        if (!drag) return;
        const start = drag.starts.get(element.id);
        let dx = event.target.x() - start.x;
        let dy = event.target.y() - start.y;
        if (snapping(event)) {
            const moved = moveElement(element, dx, dy);
            const anchor = element.type === ELEMENT_TYPE.STAMP
                ? snapStampCenter(grid, assetsById.get(element.assetId), moved.x, moved.y)
                : snapPoint(grid, ...(moved.points ? [moved.points[0], moved.points[1]] : [moved.x, moved.y]));
            const original = moved.points ? { x: moved.points[0], y: moved.points[1] } : moved;
            dx += anchor.x - original.x;
            dy += anchor.y - original.y;
        }
        // Line nodes keep their points; their node offset goes back to zero.
        const before = drag.ids.map((id) => editor.elementsById.get(id)).filter(Boolean);
        // Line nodes keep their points; their node offset goes back to zero.
        before.filter((entry) => entry.points).forEach((entry) => nodeOf(entry.id)?.position({ x: 0, y: 0 }));
        if (Math.abs(dx) < 1e-9 && Math.abs(dy) < 1e-9) return;
        run(changeElements(before, before.map((entry) => moveElement(entry, dx, dy)), 'Verschieben'));
    };

    // Transformer on selected stamps (size, rotation).
    const selectedStampIds = useMemo(() => editor.selectedElements
        .filter((element) => element.type === ELEMENT_TYPE.STAMP)
        .map((element) => element.id), [editor.selectedElements]);

    // A selection with drawn elements turns as a whole with the rotate handle; the transformer then stays off.
    const rotateBox = useMemo(() => (
        !readOnly && tool === TOOL.SELECT && editor.selectedElements.some((element) => element.type !== ELEMENT_TYPE.STAMP)
            ? selectionBounds(editor.selectedElements) : null
    ), [readOnly, tool, editor.selectedElements]);

    useEffect(() => {
        const transformer = transformerRef.current;
        if (!transformer) return;
        const nodes = readOnly || tool !== TOOL.SELECT || rotateBox ? [] : selectedStampIds.map(nodeOf).filter(Boolean);
        transformer.nodes(nodes);
        transformer.getLayer()?.batchDraw();
    }, [selectedStampIds, readOnly, tool, document, rotateBox]);

    /** Shows the selection turned by degrees, on the nodes only (as dragging does); 0 restores them. */
    const previewRotation = (degrees, center) => {
        const layers = new Set();
        editor.selectedElements.forEach((element) => {
            const node = nodeOf(element.id);
            if (!node) return;
            layers.add(node.getLayer());
            if (element.points) {
                // Line nodes draw their points at the origin: turn the node about the centre.
                const turning = degrees !== 0;
                node.position(turning ? center : { x: 0, y: 0 });
                node.offset(turning ? center : { x: 0, y: 0 });
                node.rotation(degrees);
                return;
            }
            const turned = rotateElement(element, degrees, center);
            node.position({ x: turned.x, y: turned.y });
            if (element.type === ELEMENT_TYPE.STAMP) node.rotation(turned.rotation);
        });
        layers.forEach((layer) => layer?.batchDraw());
    };

    const finishRotation = (degrees) => {
        previewRotation(0, { x: 0, y: 0 });
        if (Math.abs(degrees) < 1e-6) return;
        const before = editor.selectedElements;
        run(changeElements(before, rotateSelection(before, degrees), 'Drehen'));
    };

    // Stretching (side anchors, Shift frees the corners): only when every selected stamp may be stretched and all
    // point the same way; stamps turned against each other would be sheared.
    const stretchable = useMemo(() => {
        const stamps = editor.selectedElements.filter((element) => element.type === ELEMENT_TYPE.STAMP);
        if (stamps.length === 0 || !stamps.every((stamp) => isStretchable(assetsById.get(stamp.assetId)))) return false;
        const turn = (stamp) => normalizeRotation(stamp.rotation) % HALF_TURN;
        return stamps.every((stamp) => Math.abs(turn(stamp) - turn(stamps[0])) < 1e-6);
    }, [editor.selectedElements, assetsById]);

    const transformEnd = () => {
        const nodes = transformerRef.current.nodes();
        const before = [];
        const after = [];
        let clamped = false;
        nodes.forEach((node) => {
            const element = editor.selectedElements.find((entry) => entry.id === node.id());
            if (!element) return;
            const result = scaledStamp(element, assetsById.get(element.assetId), node.scaleX(), node.scaleY());
            clamped ||= result.clamped;
            node.scale({ x: 1, y: 1 });
            node.skew({ x: 0, y: 0 });
            before.push(element);
            after.push({ ...result.stamp, x: node.x(), y: node.y(), rotation: normalizeRotation(node.rotation()) });
        });
        if (clamped) onMessage('Die Grösse ist auf die Grenzen des Assets begrenzt (Bibliothek: Grösse min/max).');
        if (after.length) run(changeElements(before, after, 'Grösse und Drehung'));
    };

    // Stable handler object for the memoised element nodes; it always calls the newest functions.
    const latestHandlers = useRef(null);
    latestHandlers.current = { elementPress, dragStart, dragMove, dragEnd };
    const handlers = useMemo(() => ({
        register: (id, node) => (node ? nodesRef.current.set(id, node) : nodesRef.current.delete(id)),
        press: (element, event) => latestHandlers.current.elementPress(element, event),
        dragStart: (element) => latestHandlers.current.dragStart(element),
        dragMove: (element, event) => latestHandlers.current.dragMove(element, event),
        dragEnd: (element, event) => latestHandlers.current.dragEnd(element, event),
    }), []);

    // Drop of an asset from the library.
    const onDrop = (event) => {
        const id = Number(event.dataTransfer.getData(ASSET_DRAG_TYPE));
        const asset = assetsById.get(id);
        if (!asset || readOnly) return;
        event.preventDefault();
        stageRef.current.setPointersPositions(event.nativeEvent);
        const { x, y } = pointer();
        placeStamp(asset, x, y, null);
    };

    const background = document.background;
    const backgroundScale = background.tileSize / TILE_PIXELS;
    const patches = patchTile(background);
    const patchScale = (background.tileSize * PATCH_REPEAT) / PATCH_PIXELS;
    const selectedSet = useMemo(() => new Set(selection), [selection]);
    const cursorStyle = panRef.current ? 'grabbing' : panActive ? 'grab' : tool === TOOL.SELECT ? 'default' : 'crosshair';

    const ghost = tool === TOOL.STAMP && armedAsset && cursor && !readOnly ? stampGhost(armedAsset, imageOf(armedAsset), cursor, grid, cellGrid) : null;

    const mapBackground = (
        <Group name="mm-picture-layer" id={pictureGroupId(BACKGROUND_KEY)}>
            <Rect
                width={document.size.widthM}
                height={document.size.heightM}
                fillPatternImage={patternTile(background)}
                fillPatternScale={{ x: backgroundScale, y: backgroundScale }}
                listening={false}
                shadowColor="#000"
                shadowBlur={20}
                shadowOpacity={0.5}
            />
            {patches && (
                <Rect width={document.size.widthM} height={document.size.heightM} fillPatternImage={patches} fillPatternScale={{ x: patchScale, y: patchScale }} listening={false} />
            )}
        </Group>
    );
    const renderLayer = (layer) => (renderingLayers ? renderPictureLayer(layer) : renderEditorLayer(layer));
    const renderPictureLayer = (layer) => {
        if (layer.kind === LAYER_KIND.GRID || layer.kind === LAYER_KIND.NOTES) return null;
        return (
            <Group key={layer.id} name="mm-picture-layer" id={pictureGroupId(layer.id)}>
                <LayerElements layer={layer} opacity={1} editable={false} selectedSet={NO_SELECTION} scale={null}
                               assetsById={assetsById} imageOf={imageOf} handlers={handlers} mapSize={document.size} />
            </Group>
        );
    };
    const renderEditorLayer = (layer) => {
        const opacity = layerOpacity(layer, document.levels);
        if (opacity === 0) return null;
        if (layer.kind === LAYER_KIND.GRID) {
            return <GridShape key={layer.id} grid={layer.grid} view={visibleView} size={document.size} scale={view.scale} opacity={opacity} />;
        }
        const editable = !readOnly && isEditable(layer, document.levels) && tool === TOOL.SELECT && !panActive;
        // Only notes and selected elements depend on the zoom; other layers keep their props.
        const needsScale = layer.kind === LAYER_KIND.NOTES || layer.elements.some((element) => selectedSet.has(element.id));
        return (
            <LayerElements
                key={layer.id}
                layer={layer}
                opacity={opacity}
                editable={editable}
                selectedSet={selectedSet}
                scale={needsScale ? view.scale : null}
                assetsById={assetsById}
                imageOf={imageOf}
                handlers={handlers}
                mapSize={document.size}
            />
        );
    };

    return (
        <div
            ref={containerRef}
            className="mm-canvas"
            style={{ cursor: cursorStyle }}
            onDragOver={(event) => {
                if (event.dataTransfer.types.includes(ASSET_DRAG_TYPE)) event.preventDefault();
            }}
            onDrop={onDrop}
            onContextMenu={(event) => event.preventDefault()}
        >
            <Stage
                ref={stageRef}
                width={stageSize.width}
                height={stageSize.height}
                scaleX={view.scale}
                scaleY={view.scale}
                x={view.x}
                y={view.y}
                onWheel={onWheel}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerLeave={() => {
                    finishScatter();
                    setCursor(null);
                    onCursor(null);
                }}
                onDblClick={onDoubleClick}
                onDblTap={onDoubleTap}
            >
                {drawingGroups(document.layers).map((group, index) => (
                    <Layer key={group.isolated ? group.layers[0].id : `shared-${index}`} listening={!viewMoving && tool === TOOL.SELECT && !readOnly}>
                        {index === 0 && mapBackground}
                        {group.layers.map(renderLayer)}
                    </Layer>
                ))}
                <Layer ref={overlayLayerRef} listening={tool === TOOL.SELECT && !readOnly}>
                    {ghost}
                    {scattered && <ScatterDraft stamps={scattered} assetsById={assetsById} imageOf={imageOf} />}
                    {tool === TOOL.STAMP_BRUSH && cursor && !readOnly && (
                        <Circle x={cursor.x} y={cursor.y} radius={toolSettings.stampBrush.radiusM} stroke={DRAW_COLOR} strokeWidth={2 / view.scale} dash={[6 / view.scale, 4 / view.scale]} listening={false} />
                    )}
                    {draft && <DraftLine draft={draft} cursor={cursor} scale={view.scale} brush={toolSettings.brush} rough={toolSettings.rough} />}
                    {rotateBox && <RotateHandle box={rotateBox} scale={view.scale} onPreview={previewRotation} onFinish={finishRotation} />}
                    <Transformer
                        ref={transformerRef}
                        keepRatio
                        shiftBehavior={stretchable ? 'inverted' : 'default'}
                        rotationSnaps={[0, 45, 90, 135, 180, 225, 270, 315]}
                        rotationSnapTolerance={4}
                        enabledAnchors={stretchable ? STRETCH_ANCHORS : CORNER_ANCHORS}
                        anchorSize={9}
                        borderStroke={DRAW_COLOR}
                        anchorStroke={DRAW_COLOR}
                        onTransformEnd={transformEnd}
                    />
                </Layer>
            </Stage>
            {band && (
                <div
                    className="mm-canvas__band"
                    style={{
                        left: Math.min(band.x0, band.x1), top: Math.min(band.y0, band.y1),
                        width: Math.abs(band.x1 - band.x0), height: Math.abs(band.y1 - band.y0),
                    }}
                />
            )}
            {polygonDraft && (
                <div className="mm-canvas__hint">
                    Klicken setzt Punkte · Doppelklick oder Enter beendet · Klick auf den ersten Punkt schliesst · Rücktaste entfernt den letzten Punkt · Esc bricht ab
                </div>
            )}
        </div>
    );
}

/**
 * Elements of one layer. The element nodes are memoised: zooming and panning re-render only selected elements and
 * notes (they depend on the scale), not the thousands of others.
 */
const LayerElements = memo(function LayerElements({ layer, opacity, editable, selectedSet, scale, assetsById, imageOf, handlers, mapSize }) {
    return layer.elements.map((element) => {
        const asset = element.assetId != null ? assetsById.get(element.assetId) : null;
        const selected = selectedSet.has(element.id);
        return (
            <ElementNode
                key={element.id}
                element={element}
                asset={asset}
                image={asset ? imageOf(asset) : null}
                brushImage={element.brush?.assetId != null ? imageOf(assetsById.get(element.brush.assetId)) : null}
                textureImage={element.fill?.textureAssetId != null ? imageOf(assetsById.get(element.fill.textureAssetId)) : null}
                cliffImage={element.style?.cliff ? imageOf(assetsById.get(element.style.cliff.assetId)) : null}
                selected={selected}
                layerOpacity={opacity}
                scale={selected || element.type === ELEMENT_TYPE.NOTE ? scale : null}
                editable={editable}
                handlers={handlers}
                mapSize={mapSize}
            />
        );
    });
});

/**
 * Dashed box around the selection with a round handle above it. Dragging the handle turns the selection about the
 * middle of the box; Shift turns in steps of 15 degrees.
 */
function RotateHandle({ box, scale, onPreview, onFinish }) {
    const frameRef = useRef(null);
    const angleRef = useRef(0);
    const center = { x: (box.x0 + box.x1) / 2, y: (box.y0 + box.y1) / 2 };
    const start = { x: center.x, y: box.y0 - HANDLE_GAP_PIXELS / scale };
    const turnFrame = (degrees) => {
        frameRef.current?.position(degrees ? center : { x: 0, y: 0 });
        frameRef.current?.offset(degrees ? center : { x: 0, y: 0 });
        frameRef.current?.rotation(degrees);
    };
    return (
        <>
            <Group ref={frameRef} listening={false}>
                <Rect x={box.x0} y={box.y0} width={box.x1 - box.x0} height={box.y1 - box.y0} stroke={DRAW_COLOR} strokeWidth={1 / scale} dash={[4 / scale, 4 / scale]} />
                <Line points={[center.x, box.y0, start.x, start.y]} stroke={DRAW_COLOR} strokeWidth={1 / scale} />
            </Group>
            <Circle
                x={start.x}
                y={start.y}
                radius={HANDLE_RADIUS_PIXELS / scale}
                fill="#ffffff"
                stroke={DRAW_COLOR}
                strokeWidth={2 / scale}
                draggable
                onPointerDown={(event) => {
                    event.cancelBubble = true;
                }}
                onDragMove={(event) => {
                    angleRef.current = handleAngle(center, start, event.target.position(), event.evt.shiftKey);
                    turnFrame(angleRef.current);
                    onPreview(angleRef.current, center);
                }}
                onDragEnd={(event) => {
                    event.target.position(start);
                    turnFrame(0);
                    onFinish(angleRef.current);
                    angleRef.current = 0;
                }}
            />
        </>
    );
}

/** Stamps of the running stamp brush drag, half transparent until the mouse is released. */
function ScatterDraft({ stamps, assetsById, imageOf }) {
    return stamps.map((stamp) => {
        const image = imageOf(assetsById.get(stamp.assetId));
        const shared = { x: stamp.x, y: stamp.y, rotation: stamp.rotation, offsetX: stamp.w / 2, offsetY: stamp.h / 2, opacity: 0.7, listening: false };
        if (!image) return <Rect key={stamp.id} {...shared} width={stamp.w} height={stamp.h} stroke={DRAW_COLOR} strokeWidth={0.05} />;
        return (
            <Group key={stamp.id} {...shared}>
                <KImage image={image} width={stamp.w} height={stamp.h} {...(stamp.flipX ? { x: stamp.w, scaleX: -1 } : {})} />
            </Group>
        );
    });
}

function stampGhost(asset, image, cursor, grid, cellGrid) {
    const aspect = image ? (image.naturalWidth || image.width) / (image.naturalHeight || image.height) : null;
    const stamp = createStamp({ id: 'ghost', asset, x: cursor.x, y: cursor.y, cellMeters: cellGrid?.cellM, aspect });
    const position = snapStampCenter(grid, asset, cursor.x, cursor.y);
    const shared = { x: position.x, y: position.y, width: stamp.w, height: stamp.h, offsetX: stamp.w / 2, offsetY: stamp.h / 2, opacity: 0.6, listening: false };
    return image ? <KImage {...shared} image={image} /> : <Rect {...shared} stroke={DRAW_COLOR} strokeWidth={0.05} dash={[0.2, 0.2]} />;
}

function DraftLine({ draft, cursor, scale, brush, rough }) {
    if (draft.type === ROUGH_DRAFT) {
        const erasing = rough.erase && rough.mode === ROUGH_MODE.CAVE;
        return <Line points={draft.points} stroke={erasing ? '#e5484d' : DRAW_COLOR} strokeWidth={roughStrokeWidth(rough)} opacity={0.35} lineCap="round" lineJoin="round" listening={false} />;
    }
    if (draft.shape) {
        const outline = shapeOutline(draft.shape, draft.start, draft.end, draft.square);
        const paint = brush.mode === BRUSH_MODE.BLEND || brush.mode === BRUSH_MODE.SOFTEN ? DRAW_COLOR : brush.color;
        return draft.type === ELEMENT_TYPE.STROKE
            ? <Line points={outline.points} closed={outline.closed} stroke={paint} strokeWidth={brush.sizeM} opacity={brush.opacity * 0.8} lineCap="round" lineJoin="round" listening={false} />
            : <Line points={outline.points} closed fill="rgba(77,163,255,0.2)" stroke={DRAW_COLOR} strokeWidth={2 / scale} dash={[6 / scale, 4 / scale]} listening={false} />;
    }
    if (draft.type === ELEMENT_TYPE.STROKE && (brush.mode === BRUSH_MODE.BLEND || brush.mode === BRUSH_MODE.SOFTEN)) {
        return <Line points={draft.points} stroke={DRAW_COLOR} strokeWidth={brush.sizeM} opacity={0.35} lineCap="round" lineJoin="round" listening={false} />;
    }
    if (draft.type === ELEMENT_TYPE.STROKE) {
        return <Line points={draft.points} stroke={brush.color} strokeWidth={brush.sizeM} opacity={brush.opacity * 0.8} lineCap="round" lineJoin="round" listening={false} />;
    }
    const points = cursor ? [...draft.points, cursor.x, cursor.y] : draft.points;
    return (
        <>
            <Line points={points} closed={draft.type === ELEMENT_TYPE.AREA} fill={draft.type === ELEMENT_TYPE.AREA ? 'rgba(77,163,255,0.2)' : undefined} stroke={DRAW_COLOR} strokeWidth={2 / scale} dash={[6 / scale, 4 / scale]} listening={false} />
            <Rect x={draft.points[0] - 5 / scale} y={draft.points[1] - 5 / scale} width={10 / scale} height={10 / scale} stroke={DRAW_COLOR} strokeWidth={2 / scale} listening={false} />
        </>
    );
}
