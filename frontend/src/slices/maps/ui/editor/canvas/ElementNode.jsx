import { memo, useMemo } from 'react';
import { Group, Image as KImage, Label, Line, Rect, Shape, Tag, Text } from 'react-konva';

import { contextPattern, patternTile, TILE_PIXELS } from '../../../framework/canvas/patternCanvas.js';
import { tintedTip } from '../../../framework/canvas/assetImages.js';
import { cliffTile } from '../../../framework/canvas/cliffTile.js';
import { cliffPieces } from '../../../usecase/cliffPath.js';
import { caveTextures, EDGE_ALPHA, EDGE_COLOR, EDGE_WIDTH_SHARE, isTextured, RIDGE_ALPHA, RIDGE_COLOR, RIDGE_WIDTH_SHARE, ROCK_TINT_ALPHA } from '../../../usecase/caveLook.js';
import { hasSquareEnds } from '../../../usecase/editorTools.js';
import { BRUSH_MODE, ELEMENT_TYPE, FILL_MODE } from '../../../usecase/mapDocument.js';
import { roadEdgeWidth, roadTexture } from '../../../usecase/patterns/roadTextures.js';
import { featherBlurPixels } from '../../../usecase/regions.js';
import { elementParts, roundCorners } from '../../../usecase/shapes.js';
import { pathLength, SOFTEN_SPACING, softenBlurMeters, softenPixelBox, stampPositions } from '../../../usecase/strokes.js';
import { dabFactors, pressureAt, pressureProfile, usesPressure } from '../../../usecase/pressureDynamics.js';

const SELECTION_COLOR = '#4da3ff';
/** Width of the invisible hit line around thin paths, in screen pixels. */
const HIT_PIXELS = 10;
const NOTE_FONT_PIXELS = 14;
/** Glow around selected lines, in screen pixels. Konva scales shadowBlur with the stage, so it is divided by the scale. */
const SELECTION_GLOW_PIXELS = 10;
/** Hit width of thin paths when the scale is not passed (not selected: no re-render on zoom). */
const MIN_HIT_METERS = 0.4;
const NOTE_PADDING_PIXELS = 5;
const DEFAULT_TEXTURE_METERS = 2;
const QUARTER_TURN_DEGREES = 90;
/** Soft shadow of the cave walls: wider than the wall, faint. */
const CAVE_SHADOW_FACTOR = 2.2;
const CAVE_SHADOW_ALPHA = 0.35;
const CLIFF_SEAM_SHARE = 0.01;

/**
 * One element of the map document as Konva node. Coordinates are meters (the stage scales).
 * common: Konva props for id, dragging and events, set by the canvas.
 */
function ElementNode({ element, asset, image, brushImage, textureImage, cliffImage, selected, scale, layerOpacity, editable, handlers, mapSize }) {
    const common = {
        id: element.id,
        ref: (node) => handlers.register(element.id, node),
        listening: editable,
        draggable: editable,
        onPointerDown: (event) => handlers.press(element, event),
        onDragStart: () => handlers.dragStart(element),
        onDragMove: (event) => handlers.dragMove(element, event),
        onDragEnd: (event) => handlers.dragEnd(element, event),
    };
    switch (element.type) {
        case ELEMENT_TYPE.STAMP:
            return <StampNode element={element} layerOpacity={layerOpacity} asset={asset} image={image} common={common} />;
        case ELEMENT_TYPE.PATH:
            return <PathNode element={element} layerOpacity={layerOpacity} selected={selected} scale={scale} cliffImage={cliffImage} common={common} />;
        case ELEMENT_TYPE.AREA:
            if (element.cave) return <CaveNode element={element} mapSize={mapSize} layerOpacity={layerOpacity} selected={selected} scale={scale} common={common} />;
            return <AreaNode element={element} layerOpacity={layerOpacity} selected={selected} scale={scale} textureImage={textureImage} common={common} />;
        case ELEMENT_TYPE.STROKE:
            return <StrokeNode element={element} layerOpacity={layerOpacity} selected={selected} scale={scale} brushImage={brushImage} common={common} />;
        case ELEMENT_TYPE.NOTE:
            return <NoteNode element={element} layerOpacity={layerOpacity} selected={selected} scale={scale} common={common} />;
        default:
            return null;
    }
}

export default memo(ElementNode);

function StampNode({ element, asset, image, layerOpacity, common }) {
    const shared = {
        ...common,
        x: element.x,
        y: element.y,
        width: element.w,
        height: element.h,
        offsetX: element.w / 2,
        offsetY: element.h / 2,
        rotation: element.rotation,
        opacity: (element.opacity ?? 1) * layerOpacity,
    };
    // Picture still loading, or the asset was deleted.
    const placeholder = { fill: asset ? 'rgba(255,255,255,0.15)' : 'rgba(229,72,77,0.35)', stroke: asset ? '#999' : '#e5484d', strokeWidth: 0.05, dash: [0.2, 0.2] };
    if (!element.flipX) {
        return image ? <KImage {...shared} image={image} perfectDrawEnabled={false} /> : <Rect {...shared} {...placeholder} />;
    }
    // Mirrored: the group carries position, rotation and the transformer scale; the mirror stays on the inner node,
    // because MapCanvas resets the scale of the selected node to 1 after a transform.
    const { width, height, ...groupProps } = shared;
    const inner = { x: width, width, height, scaleX: -1 };
    return (
        <Group {...groupProps}>
            {image ? <KImage {...inner} image={image} perfectDrawEnabled={false} /> : <Rect {...inner} {...placeholder} />}
        </Group>
    );
}

/** Lines of an element with rounded corners; memoised, because rounding multiplies the points. */
function useRoundedParts(element, closed) {
    return useMemo(
        () => elementParts(element).map((points) => roundCorners(points, closed, element.round ?? 0)),
        [element, closed],
    );
}

/** Pattern of a road surface with its scale (tileSize meters per tile) and, for planks, turned across the segment. */
function surfacePattern(native, texture, angle) {
    const pattern = contextPattern(native, texture.style);
    const factor = texture.style.tileSize / TILE_PIXELS;
    const matrix = new DOMMatrix();
    if (angle != null) matrix.rotateSelf(((angle * 180) / Math.PI) + QUARTER_TURN_DEGREES);
    pattern.setTransform(matrix.scaleSelf(factor, factor));
    return pattern;
}

/** Square ends come with square corners; otherwise both are round. */
const lineEnds = (style) => (hasSquareEnds(style) ? { lineCap: 'butt', lineJoin: 'miter' } : { lineCap: 'round', lineJoin: 'round' });

function segmentsOf(points, closed) {
    const flat = closed ? [...points, points[0], points[1]] : points;
    const segments = [];
    for (let i = 2; i < flat.length; i += 2) segments.push([flat[i - 2], flat[i - 1], flat[i], flat[i + 1]]);
    return segments;
}

/**
 * Road with a surface (style.texture). Konva has no stroke patterns: the shape strokes the line itself, first in the
 * edge colour over the full width, then with the pattern inside. Planks turn with every segment.
 */
function TexturedPathNode({ element, texture, points, selected, scale, layerOpacity, common }) {
    const { style } = element;
    const trace = (native) => {
        tracePolyline(native, points);
        if (element.closed) native.closePath();
    };
    const draw = (context) => {
        const native = context._context;
        native.lineCap = lineEnds(style).lineCap;
        native.lineJoin = lineEnds(style).lineJoin;
        if (style.dash) native.setLineDash([style.widthM * 2, style.widthM * 1.5]);
        native.strokeStyle = texture.edge;
        native.lineWidth = style.widthM;
        trace(native);
        native.stroke();
        native.lineWidth = Math.max(style.widthM - 2 * roadEdgeWidth(style.widthM), style.widthM / 2);
        if (texture.alongPath) {
            segmentsOf(points, element.closed).forEach(([x0, y0, x1, y1]) => {
                native.strokeStyle = surfacePattern(native, texture, Math.atan2(y1 - y0, x1 - x0));
                native.beginPath();
                native.moveTo(x0, y0);
                native.lineTo(x1, y1);
                native.stroke();
            });
        } else {
            native.strokeStyle = surfacePattern(native, texture, null);
            trace(native);
            native.stroke();
        }
        native.setLineDash([]);
    };
    return (
        <Shape
            {...common}
            sceneFunc={draw}
            hitFunc={(context, shape) => {
                trace(context);
                context.strokeShape(shape);
            }}
            stroke="#000"
            strokeWidth={style.widthM}
            hitStrokeWidth={Math.max(style.widthM, scale ? HIT_PIXELS / scale : MIN_HIT_METERS)}
            opacity={layerOpacity}
            shadowColor={SELECTION_COLOR}
            shadowBlur={selected && scale ? SELECTION_GLOW_PIXELS / scale : 0}
            shadowEnabled={selected}
            perfectDrawEnabled={false}
        />
    );
}

/**
 * Cliff path: the straight cliff picture repeated along the line, one piece per straight part (usecase/cliffPath.js).
 * The band is centred on the line; the top edge of the picture (high side) lies left of the drawing direction.
 * Without the picture (loading, deleted asset) a dashed line shows where the cliff runs.
 */
function CliffPathNode({ element, points, image, selected, scale, layerOpacity, common }) {
    const { widthM } = element.style.cliff;
    const tile = image ? cliffTile(image) : null;
    const tileM = tile ? (widthM * tile.width) / tile.height : 0;
    const pieces = useMemo(() => cliffPieces(points, element.closed, widthM, tileM), [points, element.closed, widthM, tileM]);
    const trace = (context) => {
        tracePolyline(context, points);
        if (element.closed) context.closePath();
    };
    const draw = (context) => {
        const native = context._context;
        if (tile) {
            // A hair more length per piece hides the seam that anti-aliasing leaves between two pieces.
            const seam = widthM * CLIFF_SEAM_SHARE;
            pieces.forEach((piece) => {
                native.save();
                native.translate(piece.x, piece.y);
                native.rotate(piece.angle);
                native.drawImage(tile, piece.tileStart * tile.width, 0, Math.max(1, piece.tileShare * tile.width), tile.height,
                    -piece.before, -widthM / 2, piece.length + piece.before + piece.after + seam, widthM);
                native.restore();
            });
        }
        if (!tile || (selected && scale)) {
            trace(native);
            native.setLineDash(scale ? [6 / scale, 4 / scale] : [widthM / 4, widthM / 6]);
            native.lineWidth = scale ? 2 / scale : widthM / 10;
            native.strokeStyle = SELECTION_COLOR;
            native.stroke();
            native.setLineDash([]);
        }
    };
    return (
        <Shape
            {...common}
            sceneFunc={draw}
            hitFunc={(context, shape) => {
                trace(context);
                context.strokeShape(shape);
            }}
            stroke="#000"
            strokeWidth={widthM}
            hitStrokeWidth={Math.max(widthM, scale ? HIT_PIXELS / scale : MIN_HIT_METERS)}
            opacity={layerOpacity}
            perfectDrawEnabled={false}
        />
    );
}

function PathNode({ element, selected, scale, layerOpacity, cliffImage, common }) {
    const { style } = element;
    const [points] = useRoundedParts(element, element.closed);
    if (style.cliff) {
        return <CliffPathNode element={element} points={points} image={cliffImage} selected={selected} scale={scale} layerOpacity={layerOpacity} common={common} />;
    }
    const texture = roadTexture(style.texture);
    if (texture) {
        return <TexturedPathNode element={element} texture={texture} points={points} selected={selected} scale={scale} layerOpacity={layerOpacity} common={common} />;
    }
    return (
        <Line
            {...common}
            points={points}
            closed={element.closed}
            opacity={layerOpacity}
            stroke={style.color}
            strokeWidth={style.widthM}
            dash={style.dash ? [style.widthM * 2, style.widthM * 1.5] : undefined}
            {...lineEnds(style)}
            hitStrokeWidth={Math.max(style.widthM, scale ? HIT_PIXELS / scale : MIN_HIT_METERS)}
            shadowColor={SELECTION_COLOR}
            shadowBlur={selected && scale ? SELECTION_GLOW_PIXELS / scale : 0}
            shadowEnabled={selected}
            shadowForStrokeEnabled={selected}
            perfectDrawEnabled={false}
        />
    );
}

function fillProps(fill, textureImage) {
    if (fill.mode === FILL_MODE.PATTERN && fill.pattern) {
        const scale = fill.pattern.tileSize / TILE_PIXELS;
        return { fillPatternImage: patternTile(fill.pattern), fillPatternScale: { x: scale, y: scale }, fillPatternRepeat: 'repeat' };
    }
    if (fill.mode === FILL_MODE.TEXTURE && textureImage) {
        const scale = (fill.tileM ?? DEFAULT_TEXTURE_METERS) / (textureImage.naturalWidth || textureImage.width);
        return { fillPatternImage: textureImage, fillPatternScale: { x: scale, y: scale }, fillPatternRepeat: 'repeat' };
    }
    return { fill: fill.color };
}

/** Path of the rings; begin false adds them to the open path. */
function traceRings(context, rings, begin = true) {
    if (begin) context.beginPath();
    rings.forEach((ring) => {
        context.moveTo(ring[0], ring[1]);
        for (let i = 2; i < ring.length; i += 2) context.lineTo(ring[i], ring[i + 1]);
        context.closePath();
    });
}

/** Area with all rings of merged areas in one path: the nonzero fill covers their union once. */
function AreaNode({ element, selected, scale, textureImage, layerOpacity, common }) {
    const { fill, stroke } = element;
    const rings = useRoundedParts(element, true);
    return (
        <Shape
            {...common}
            sceneFunc={(context, shape) => {
                traceRings(context, rings);
                // Soft edge: only the fill is blurred; the outline and the selection stay sharp. Without
                // CanvasRenderingContext2D.filter (older Safari) the edge stays hard.
                const native = context._context;
                const matrix = native.getTransform();
                const blur = featherBlurPixels(fill.featherM, Math.hypot(matrix.a, matrix.b));
                if (blur > 0 && native.filter !== undefined) native.filter = `blur(${blur}px)`;
                context.fillShape(shape);
                if (blur > 0 && native.filter !== undefined) native.filter = 'none';
                context.strokeShape(shape);
            }}
            hitFunc={(context, shape) => {
                traceRings(context, rings);
                context.fillStrokeShape(shape);
            }}
            {...fillProps(fill, textureImage)}
            opacity={(fill.opacity ?? 1) * layerOpacity}
            stroke={selected ? SELECTION_COLOR : stroke?.color}
            strokeWidth={selected ? 2 / scale : stroke?.widthM ?? 0}
            strokeEnabled={selected || Boolean(stroke)}
            dash={selected ? [6 / scale, 4 / scale] : undefined}
            lineJoin="round"
            perfectDrawEnabled={false}
        />
    );
}

/** Pattern of a texture style in meters (one tile = tileSize meters). */
function meterPattern(native, style) {
    const pattern = contextPattern(native, style);
    const factor = style.tileSize / TILE_PIXELS;
    pattern.setTransform(new DOMMatrix().scaleSelf(factor, factor));
    return pattern;
}

/**
 * Cave of the rock brush: the rings are the open passages. Outside them the map is rock (outsideColor); inside, a wall
 * band and a soft shadow run along the rings. Textured (default): stone texture tinted with the rock colour outside,
 * a textured wall band with a dark break edge and a light ridge, so the walls look like cliffs. Only the walls react
 * to the mouse, so the floor stays free for the elements below.
 */
function CaveNode({ element, mapSize, selected, scale, layerOpacity, common }) {
    const { cave } = element;
    const rings = useRoundedParts(element, true);
    const textured = isTextured(cave);
    const draw = (context) => {
        const native = context._context;
        const textures = textured ? caveTextures(cave) : null;
        // Konva has set the layer opacity as globalAlpha.
        const opacity = native.globalAlpha;
        native.save();
        native.beginPath();
        native.rect(0, 0, mapSize.widthM, mapSize.heightM);
        traceRings(native, rings, false);
        if (textured) {
            native.fillStyle = meterPattern(native, textures.rock);
            native.fill('evenodd');
            native.globalAlpha = opacity * ROCK_TINT_ALPHA;
        }
        native.fillStyle = cave.outsideColor;
        native.fill('evenodd');
        native.globalAlpha = opacity;
        traceRings(native, rings);
        native.clip('evenodd');
        native.lineJoin = 'round';
        native.strokeStyle = cave.wallColor;
        native.globalAlpha = opacity * CAVE_SHADOW_ALPHA;
        native.lineWidth = cave.wallM * 2 * CAVE_SHADOW_FACTOR;
        native.stroke();
        native.globalAlpha = opacity;
        native.lineWidth = cave.wallM * 2;
        if (textured) native.strokeStyle = meterPattern(native, textures.wall);
        native.stroke();
        if (textured) {
            native.globalAlpha = opacity * RIDGE_ALPHA;
            native.strokeStyle = RIDGE_COLOR;
            native.lineWidth = cave.wallM * 2 * RIDGE_WIDTH_SHARE;
            native.stroke();
            native.globalAlpha = opacity * EDGE_ALPHA;
            native.strokeStyle = EDGE_COLOR;
            native.lineWidth = cave.wallM * 2 * EDGE_WIDTH_SHARE;
            native.stroke();
            native.globalAlpha = opacity;
        }
        native.restore();
        if (selected && scale) {
            traceRings(native, rings);
            native.setLineDash([6 / scale, 4 / scale]);
            native.lineWidth = 2 / scale;
            native.strokeStyle = SELECTION_COLOR;
            native.stroke();
            native.setLineDash([]);
        }
    };
    return (
        <Shape
            {...common}
            sceneFunc={draw}
            hitFunc={(context, shape) => {
                traceRings(context, rings);
                context.strokeShape(shape);
            }}
            stroke="#000"
            strokeWidth={cave.wallM}
            hitStrokeWidth={Math.max(cave.wallM * 2, scale ? HIT_PIXELS / scale : MIN_HIT_METERS)}
            opacity={layerOpacity}
            perfectDrawEnabled={false}
        />
    );
}

function tracePolyline(context, points) {
    context.beginPath();
    context.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) context.lineTo(points[i], points[i + 1]);
    if (points.length === 2) context.lineTo(points[0] + 1e-3, points[1]);
}

/**
 * Soften stroke: blurs the canvas inside round spots along the stroke. It reads what the layers below (and earlier
 * elements of its layer) drew on the same canvas. Needs CanvasRenderingContext2D.filter (Chrome, Edge, Firefox; Safari
 * from version 18): without it the stroke draws nothing.
 */
function drawSoften(native, parts, brush) {
    const matrix = native.getTransform();
    const pixelsPerMeter = Math.hypot(matrix.a, matrix.b);
    const radius = brush.sizeM / 2;
    const blurPixels = Math.max(1, softenBlurMeters(brush) * pixelsPerMeter);
    const spots = parts.flatMap((points) => stampPositions(points, brush.sizeM * SOFTEN_SPACING));
    const toPixel = (x, y) => ({ x: matrix.a * x + matrix.c * y + matrix.e, y: matrix.b * x + matrix.d * y + matrix.f });
    const box = softenPixelBox(spots, radius * pixelsPerMeter, blurPixels, toPixel, native.canvas.width, native.canvas.height);
    if (!box || native.filter === undefined) return;
    native.save();
    native.beginPath();
    spots.forEach(({ x, y }) => {
        native.moveTo(x + radius, y);
        native.arc(x, y, radius, 0, 2 * Math.PI);
    });
    native.clip();
    native.setTransform(1, 0, 0, 1, 0, 0);
    native.filter = `blur(${blurPixels}px)`;
    native.drawImage(native.canvas, box.x, box.y, box.w, box.h, box.x, box.y, box.w, box.h);
    native.restore();
}

function StrokeNode({ element, selected, scale, brushImage, layerOpacity, common }) {
    const { brush } = element;
    const parts = useRoundedParts(element, false);
    if (brush.mode === BRUSH_MODE.SOFTEN) return <SoftenStroke parts={parts} brush={brush} selected={selected} scale={scale} common={common} />;
    const drawTips = (context) => {
        const native = context._context;
        const tip = tintedTip(brushImage, brush.color);
        const size = brush.sizeM;
        const step = size * (brush.spacing ?? 0.25);
        // Pen pressure: each dab gets its size and opacity from the pressure at its place along the stroke.
        const profile = usesPressure(brush) ? pressureProfile(element.points, element.pressures) : null;
        const alpha = native.globalAlpha;
        parts.forEach((points) => {
            const length = pathLength(points);
            stampPositions(points, step).forEach(({ x, y }, index) => {
                const factors = dabFactors(brush, pressureAt(profile, length > 0 ? Math.min(1, (index * step) / length) : 0));
                const dab = size * factors.size;
                native.globalAlpha = alpha * factors.opacity;
                native.drawImage(tip, x - dab / 2, y - dab / 2, dab, dab);
            });
        });
        native.globalAlpha = alpha;
    };
    const drawLine = (context) => {
        const native = context._context;
        if (brush.mode === BRUSH_MODE.PATTERN && brush.pattern) {
            const pattern = native.createPattern(patternTile(brush.pattern), 'repeat');
            const factor = brush.pattern.tileSize / TILE_PIXELS;
            pattern.setTransform(new DOMMatrix([factor, 0, 0, factor, 0, 0]));
            native.strokeStyle = pattern;
        } else {
            native.strokeStyle = brush.color;
        }
        native.lineWidth = brush.sizeM;
        native.lineCap = 'round';
        native.lineJoin = 'round';
        parts.forEach((points) => {
            tracePolyline(native, points);
            native.stroke();
        });
    };
    const blend = brush.mode === BRUSH_MODE.BLEND;
    const useTips = brush.mode !== BRUSH_MODE.PATTERN && brushImage;
    const strokeShape = (
        <Shape
            {...common}
            sceneFunc={(context) => (useTips ? drawTips(context) : drawLine(context))}
            hitFunc={(context, shape) => {
                parts.forEach((points) => {
                    tracePolyline(context, points);
                    context.strokeShape(shape);
                });
            }}
            stroke="#000"
            hitStrokeWidth={brush.sizeM}
            opacity={brush.opacity * layerOpacity}
            globalCompositeOperation={blend ? 'destination-out' : 'source-over'}
            shadowColor={SELECTION_COLOR}
            shadowBlur={selected && scale && !blend ? SELECTION_GLOW_PIXELS / scale : 0}
            shadowEnabled={selected && !blend}
            perfectDrawEnabled={false}
        />
    );
    if (!blend || !selected || !scale) return strokeShape;
    // A blend stroke itself is invisible (it clears); the selection shows its line.
    return (
        <Group>
            {strokeShape}
            {parts.map((points, index) => (
                <Line key={index} points={points} stroke={SELECTION_COLOR} strokeWidth={2 / scale} dash={[6 / scale, 4 / scale]} listening={false} />
            ))}
        </Group>
    );
}

/** A soften stroke is invisible itself; the selection shows its line like a blend stroke. */
function SoftenStroke({ parts, brush, selected, scale, common }) {
    return (
        <Group>
            <Shape
                {...common}
                sceneFunc={(context) => drawSoften(context._context, parts, brush)}
                hitFunc={(context, shape) => {
                    parts.forEach((points) => {
                        tracePolyline(context, points);
                        context.strokeShape(shape);
                    });
                }}
                stroke="#000"
                hitStrokeWidth={brush.sizeM}
                perfectDrawEnabled={false}
            />
            {selected && scale && parts.map((points, index) => (
                <Line key={index} points={points} stroke={SELECTION_COLOR} strokeWidth={2 / scale} dash={[6 / scale, 4 / scale]} listening={false} />
            ))}
        </Group>
    );
}

function NoteNode({ element, selected, scale, layerOpacity, common }) {
    return (
        <Label {...common} x={element.x} y={element.y} opacity={layerOpacity}>
            <Tag fill={element.color} stroke={selected ? SELECTION_COLOR : '#5c4a1a'} strokeWidth={(selected ? 2 : 1) / scale} cornerRadius={3 / scale} shadowColor="#000" shadowBlur={4 / scale} shadowOpacity={0.4} />
            <Text text={element.text} fontSize={NOTE_FONT_PIXELS / scale} padding={NOTE_PADDING_PIXELS / scale} fill="#2b2118" width={Math.min(260, Math.max(60, element.text.length * 8)) / scale} wrap="word" />
        </Label>
    );
}
