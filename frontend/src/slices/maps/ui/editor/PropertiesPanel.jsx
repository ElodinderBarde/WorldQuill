import {
    BringToFront, Combine, Copy, FlipHorizontal2, Group, House, PaintBucket, RotateCw, SendToBack, Settings, Trash2, Ungroup, Wheat,
} from 'lucide-react';

import { canGroup, groupElements, hasGroup, ungroupElements } from '../../usecase/groups.js';
import { canFillShape, filledShape, hasSquareEnds, targetLayerFor, withSquareEnds } from '../../usecase/editorTools.js';
import { CAVE_LABEL, CLIFF_LABEL } from '../../usecase/elementList.js';
import { cliffTileAssets, MAX_CLIFF_WIDTH_M, MIN_CLIFF_WIDTH_M, reversedPoints } from '../../usecase/cliffPath.js';
import { addElements, batch, changeElements, deleteElements, moveElementsTo, reorderElements } from '../../usecase/history.js';
import { newId } from '../../framework/newId.js';
import { isEditable } from '../../usecase/levels.js';
import { formatMeters, PATH_ROLES, pathRole } from '../../usecase/mapLabels.js';
import { assetImage } from '../../framework/canvas/assetImages.js';
import { patternPreviewUrl } from '../../framework/canvas/patternCanvas.js';
import {
    acceptsElement, BRUSH_MODE, DROP_SIDE, ELEMENT_TYPE, FILL_MODE, layerOfElement, mirrorStamps, PATH_ROLE,
} from '../../usecase/mapDocument.js';
import { isTextured } from '../../usecase/caveLook.js';
import { isCave, MAX_ROUGH_WIDTH, MIN_ROUGH_WIDTH, ROUGH_MODE, roughStrokeWidth } from '../../usecase/roughBrush.js';
import { DEFAULT_PATTERN_STYLE } from '../../usecase/patterns/backgroundPatterns.js';
import { MAX_FEATHER_METERS, REGION_TYPES, regionFill, regionType } from '../../usecase/regions.js';
import { ROAD_TEXTURES, withRoadTexture } from '../../usecase/patterns/roadTextures.js';
import { usesPressure } from '../../usecase/pressureDynamics.js';
import { MAX_DENSITY, MIN_DENSITY, presetAssets, STAMP_BRUSH_PRESETS, stampBrushPreset } from '../../usecase/stampBrush.js';
import { quarterTurn } from '../../usecase/rotation.js';
import { canMerge, DRAW_SHAPE, DRAW_SHAPES, mergeElements } from '../../usecase/shapes.js';
import {
    clampStampSize, isStretchable, isStretched, normalizeRotation, proportionalStamp, STRETCH_LIMIT, stretchStamp,
} from '../../usecase/stamps.js';
import { TOOL } from '../../usecase/useMapEditor.js';
import { MAX_SHOP_NAME_LENGTH, withShopName } from '../../usecase/generation/settlementRules.js';
import { ColorInput, Field, NumberInput, PercentSlider } from '../common/Controls.jsx';
import PatternStyleEditor from '../common/PatternStyleEditor.jsx';

const TYPE_LABEL = { STAMP: 'Stempel', PATH: 'Pfad', AREA: 'Fläche', STROKE: 'Pinselstrich', NOTE: 'Notiz' };
const MIN_BRUSH_METERS = 0.05;
const MAX_BRUSH_METERS = 200;
const MAX_LINE_METERS = 100;

/**
 * Right panel: properties of the selection; without selection the options of the active tool; with the select
 * tool and nothing selected an overview of the map with the most important shortcuts.
 */
export default function PropertiesPanel({
    editor, assetsById, library, toolSettings, setToolSettings, armedAsset, onDuplicate, onDelete, onOpenSettings, onFillFields, onFillBuildings, onMessage,
}) {
    const { selectedElements, readOnly, tool } = editor;
    if (selectedElements.length > 0) {
        return (
            <SelectionProperties
                editor={editor}
                assetsById={assetsById}
                library={library}
                onDuplicate={onDuplicate}
                onDelete={onDelete}
                onFillFields={onFillFields}
                onFillBuildings={onFillBuildings}
                onMessage={onMessage}
                toolSettings={toolSettings}
            />
        );
    }
    if (!readOnly && tool !== TOOL.SELECT && tool !== TOOL.HAND) {
        return <ToolOptions tool={tool} settings={toolSettings} setSettings={setToolSettings} library={library} armedAsset={armedAsset} mapSize={editor.document.size} />;
    }
    return <MapOverview editor={editor} onOpenSettings={onOpenSettings} />;
}

function SelectionProperties({ editor, assetsById, library, onDuplicate, onDelete, onFillFields, onFillBuildings, onMessage, toolSettings }) {
    const { selectedElements: elements, document, run, seal, readOnly } = editor;
    const types = new Set(elements.map((element) => element.type));
    const single = elements.length === 1 ? elements[0] : null;
    const onlyType = types.size === 1 ? elements[0].type : null;
    const ids = elements.map((element) => element.id);

    const update = (change, label, mergeKey = null) => {
        if (readOnly) return;
        run(changeElements(elements, elements.map(change), label, mergeKey ? `${mergeKey}:${ids.join(',')}` : null));
    };

    const targetLayers = document.layers.filter((layer) => isEditable(layer, document.levels)
        && elements.every((element) => acceptsElement(layer, element.type)));
    const currentLayer = single ? layerOfElement(document, single.id) : null;
    const moveToLayer = (layerId) => {
        run(batch([deleteElements(ids), addElements(layerId, elements)], 'In andere Ebene'));
        editor.setSelection(ids);
    };
    // The first selected element takes the lines of the others; its fill or brush stays.
    const merge = () => {
        const merged = mergeElements(elements);
        run(batch([changeElements([elements[0]], [merged]), deleteElements(ids.slice(1))], 'Verschmelzen'));
        editor.setSelection([merged.id]);
    };
    const group = () => run(changeElements(elements, groupElements(elements, newId), 'Gruppieren'));
    const ungroup = () => run(changeElements(elements, ungroupElements(elements), 'Gruppierung aufheben'));
    // "Füllen": an area with the shape of the line, directly below it; the line stays as outline.
    const fillShape = () => {
        const fitting = currentLayer && acceptsElement(currentLayer, ELEMENT_TYPE.AREA) && isEditable(currentLayer, document.levels);
        const layer = fitting ? currentLayer : targetLayerFor(document, ELEMENT_TYPE.AREA);
        if (!layer) {
            onMessage('Keine Ebene für Flächen: Lege eine Ebene «Gelände» oder «Objekte» an oder entsperre sie.');
            return;
        }
        const area = filledShape(newId(), single, toolSettings);
        const commands = [addElements(layer.id, [area])];
        if (fitting) commands.push(moveElementsTo([area.id], single.id, DROP_SIDE.BACK));
        run(batch(commands, 'Füllen'));
        editor.setSelection([area.id]);
    };
    const roundable = onlyType === ELEMENT_TYPE.PATH || onlyType === ELEMENT_TYPE.AREA || onlyType === ELEMENT_TYPE.STROKE;

    return (
        <div className="mm-properties">
            <h3 className="mm-panel-title">
                {single ? (isCave(single) ? CAVE_LABEL : single.style?.cliff ? CLIFF_LABEL : TYPE_LABEL[single.type]) : `${elements.length} Elemente`}
                {single?.type === ELEMENT_TYPE.STAMP && <span className="mm-muted"> · {assetsById.get(single.assetId)?.name ?? 'Asset fehlt'}</span>}
            </h3>

            {!readOnly && (
                <div className="mm-row mm-row--wrap">
                    <button type="button" className="mm-icon-button" onClick={onDuplicate} title="Duplizieren (Ctrl+D)" aria-label="Duplizieren"><Copy size={16} /></button>
                    <button type="button" className="mm-icon-button" onClick={() => run(reorderElements(ids, Infinity, 'Nach vorne'))} title="Ganz nach vorne" aria-label="Ganz nach vorne"><BringToFront size={16} /></button>
                    <button type="button" className="mm-icon-button" onClick={() => run(reorderElements(ids, -Infinity, 'Nach hinten'))} title="Ganz nach hinten" aria-label="Ganz nach hinten"><SendToBack size={16} /></button>
                    <button type="button" className="mm-icon-button" onClick={() => run(changeElements(elements, quarterTurn(elements), 'Drehen'))} title="Um 90° drehen (R). Frei drehen: runder Griff über der Auswahl, Shift in 15°-Schritten." aria-label="Drehen"><RotateCw size={16} /></button>
                    {types.has(ELEMENT_TYPE.STAMP) && (
                        <button type="button" className="mm-icon-button" onClick={() => update((element) => mirrorStamps([element])[0], 'Spiegeln')} title="Spiegeln (M)" aria-label="Spiegeln"><FlipHorizontal2 size={16} /></button>
                    )}
                    {canFillShape(single) && (
                        <button type="button" className="mm-icon-button" onClick={fillShape} title="Füllen: legt eine Fläche in der Form der Linie darunter (Füllung des Werkzeugs «Fläche»)" aria-label="Füllen"><PaintBucket size={16} /></button>
                    )}
                    {single?.type === ELEMENT_TYPE.AREA && !isCave(single) && (
                        <button type="button" className="mm-icon-button" onClick={() => onFillFields(single)} title="Mit Feldern füllen: teilt die Fläche in Felder wie der Generator" aria-label="Mit Feldern füllen"><Wheat size={16} /></button>
                    )}
                    {single?.type === ELEMENT_TYPE.AREA && !isCave(single) && (
                        <button type="button" className="mm-icon-button" onClick={() => onFillBuildings(single)} title="Mit Gebäuden füllen: setzt Häuser des Generators in Reihen in die Fläche" aria-label="Mit Gebäuden füllen"><House size={16} /></button>
                    )}
                    {canGroup(elements) && (
                        <button type="button" className="mm-icon-button" onClick={group} title="Gruppieren: zusammen wählen, verschieben und drehen; jedes Element behält sein Aussehen" aria-label="Gruppieren"><Group size={16} /></button>
                    )}
                    {hasGroup(elements) && (
                        <button type="button" className="mm-icon-button" onClick={ungroup} title="Gruppierung aufheben" aria-label="Gruppierung aufheben"><Ungroup size={16} /></button>
                    )}
                    {canMerge(elements) && (
                        <button type="button" className="mm-icon-button" onClick={merge} title="Verschmelzen: ein Element aus allen gewählten Flächen oder Pinselstrichen" aria-label="Verschmelzen"><Combine size={16} /></button>
                    )}
                    <button type="button" className="mm-icon-button mm-icon-button--danger" onClick={onDelete} title="Löschen (Entf)" aria-label="Löschen"><Trash2 size={16} /></button>
                </div>
            )}
            {!readOnly && canMerge(elements) && (
                <p className="mm-hint">
                    Verschmelzen fasst die {elements.length} Elemente zu einem zusammen. Füllung oder Pinsel kommen vom zuerst gewählten Element.
                    Gruppieren hält sie zusammen und lässt jedem sein Aussehen.
                </p>
            )}

            {!readOnly && targetLayers.length > 1 && (
                <Field label="Ebene">
                    <select value={currentLayer?.id ?? ''} onChange={(event) => event.target.value && moveToLayer(event.target.value)}>
                        {!currentLayer && <option value="">Verschiedene</option>}
                        {targetLayers.map((layer) => <option key={layer.id} value={layer.id}>{layer.name}</option>)}
                    </select>
                </Field>
            )}

            <fieldset className="mm-fieldset" disabled={readOnly}>
                {onlyType === ELEMENT_TYPE.STAMP && (
                    <StampFields elements={elements} single={single} assetsById={assetsById} update={update} seal={seal} onMessage={onMessage} />
                )}
                {onlyType === ELEMENT_TYPE.PATH && single && single.style.cliff && <CliffFields cliff={single.style.cliff} library={library} update={update} />}
                {onlyType === ELEMENT_TYPE.PATH && single && !single.style.cliff && <PathFields style={single.style} closed={single.closed} update={update} seal={seal} />}
                {onlyType === ELEMENT_TYPE.AREA && single && isCave(single) && <CaveFields cave={single.cave} update={update} />}
                {onlyType === ELEMENT_TYPE.AREA && single && !isCave(single) && <AreaFields element={single} library={library} update={update} seal={seal} mapSize={document.size} />}
                {onlyType === ELEMENT_TYPE.STROKE && single && <StrokeFields brush={single.brush} update={update} seal={seal} />}
                {onlyType === ELEMENT_TYPE.NOTE && single && <NoteFields note={single} update={update} seal={seal} />}
                {roundable && (
                    <Field label="Ecken abrunden" hint="Macht aus geraden Ecken Bögen.">
                        <PercentSlider value={elements[0].round ?? 0} min={0} max={1} onChange={(round) => update((element) => ({ ...element, round }), 'Abrunden', 'round')} onRelease={seal} />
                    </Field>
                )}
            </fieldset>
        </div>
    );
}

function StampFields({ elements, single, assetsById, update, seal, onMessage }) {
    const asset = single ? assetsById.get(single.assetId) : null;
    const resize = (longer) => update((element) => {
        const current = Math.max(element.w, element.h);
        const factor = longer / current;
        const owner = assetsById.get(element.assetId);
        const size = owner ? clampStampSize(owner, element.w * factor, element.h * factor) : { w: element.w * factor, h: element.h * factor };
        if (size.clamped) onMessage(`Die Grösse von «${owner.name}» liegt zwischen ${formatMeters(owner.sizeMinMeters)} und ${formatMeters(owner.sizeMaxMeters)}.`);
        return { ...element, w: size.w, h: size.h };
    }, 'Grösse');
    const stretched = Boolean(single) && isStretched(single);
    const stretch = (fields) => update((element) => {
        const owner = assetsById.get(element.assetId);
        const result = stretchStamp(element, owner, fields);
        if (result.clamped) onMessage(`Gestreckt: längere Seite höchstens ${formatMeters(owner.sizeMaxMeters * STRETCH_LIMIT)}, kürzere höchstens ${formatMeters(owner.sizeMaxMeters)}.`);
        return result.stamp;
    }, 'Strecken');
    // The picture decides the aspect ratio. The canvas has loaded it already; the promise is cached.
    const resetAspect = async () => {
        const image = asset ? await assetImage(asset).catch(() => null) : null;
        const aspect = image ? (image.naturalWidth || image.width) / (image.naturalHeight || image.height) : null;
        update((element) => proportionalStamp(element, assetsById.get(element.assetId), aspect), 'Seitenverhältnis zurücksetzen');
    };
    return (
        <div className="mm-form-grid">
            {single && stretched && (
                <>
                    <Field label="Breite" hint="Seite quer im Bild (vor der Drehung)">
                        <NumberInput value={single.w} min={0.05} unit="m" onChange={(w) => stretch({ w })} />
                    </Field>
                    <Field label="Länge" hint="Seite längs im Bild (vor der Drehung)">
                        <NumberInput value={single.h} min={0.05} unit="m" onChange={(h) => stretch({ h })} />
                    </Field>
                    <button type="button" className="mm-button" onClick={resetAspect}>Seitenverhältnis zurücksetzen</button>
                </>
            )}
            {single && !stretched && (
                <>
                    <Field label="Grösse (längere Seite)" hint={asset ? `Erlaubt: ${formatMeters(asset.sizeMinMeters)} bis ${formatMeters(asset.sizeMaxMeters)}` : undefined}>
                        <NumberInput value={Math.max(single.w, single.h)} min={0.05} unit="m" onChange={resize} />
                    </Field>
                    <p className="mm-muted">{formatMeters(single.w)} × {formatMeters(single.h)}</p>
                    {isStretchable(asset) && <p className="mm-hint">Die Griffe an den Seiten strecken den Stempel. Shift an einer Ecke streckt frei.</p>}
                </>
            )}
            {single && asset?.buildingFlag && (
                <Field label="Shop-Name" hint="Beim Veröffentlichen bekommt der neue Shop dieses Gebäudes diesen Namen. Leer: Namensgenerator.">
                    <input type="text" value={single.shopName ?? ''} maxLength={MAX_SHOP_NAME_LENGTH}
                           onChange={(event) => update((element) => withShopName(element, event.target.value), 'Shop-Name', 'shopName')}
                           onBlur={seal} />
                </Field>
            )}
            {single && (
                <>
                    <Field label="Drehung">
                        <NumberInput value={single.rotation} unit="°" onChange={(rotation) => update((element) => ({ ...element, rotation: normalizeRotation(rotation) }), 'Drehen')} />
                    </Field>
                </>
            )}
            <Field label="Deckkraft">
                <PercentSlider value={elements[0].opacity ?? 1} min={0.05} onChange={(opacity) => update((element) => ({ ...element, opacity }), 'Deckkraft', 'opacity')} onRelease={seal} />
            </Field>
        </div>
    );
}

function PathFields({ style, closed, update, seal }) {
    const setStyle = (fields, label, mergeKey) => update((element) => ({ ...element, style: { ...element.style, ...fields } }), label, mergeKey);
    return (
        <div className="mm-form-grid">
            <Field label="Art">
                <select value={style.role} onChange={(event) => {
                    const role = pathRole(event.target.value);
                    // Only roads carry a surface.
                    update((element) => ({ ...element, style: withRoadTexture({ ...element.style, role: role.id, color: role.color, widthM: role.widthM }, role.id === PATH_ROLE.ROAD ? element.style.texture : null) }), 'Pfadart');
                }}>
                    {PATH_ROLES.map((role) => <option key={role.id} value={role.id}>{role.label}</option>)}
                </select>
            </Field>
            {style.role === PATH_ROLE.ROAD && (
                <RoadTexturePicker value={style.texture ?? null} onChange={(texture) => update((element) => ({ ...element, style: withRoadTexture(element.style, texture) }), 'Belag')} />
            )}
            <Field label="Farbe"><ColorInput value={style.color} onChange={(color) => setStyle({ color }, 'Farbe')} /></Field>
            <Field label="Breite"><NumberInput value={style.widthM} min={0.01} max={MAX_LINE_METERS} unit="m" onChange={(widthM) => setStyle({ widthM }, 'Breite')} /></Field>
            <label className="mm-check"><input type="checkbox" checked={style.dash} onChange={(event) => setStyle({ dash: event.target.checked }, 'Gestrichelt')} /> Gestrichelt</label>
            <label className="mm-check" title="Die Linie endet genau am Endpunkt, mit eckigen Ecken (lose Mauerstücke)">
                <input type="checkbox" checked={hasSquareEnds(style)} onChange={(event) => update((element) => ({ ...element, style: withSquareEnds(element.style, event.target.checked) }), 'Enden')} /> Eckige Enden
            </label>
            <label className="mm-check"><input type="checkbox" checked={closed} onChange={(event) => update((element) => ({ ...element, closed: event.target.checked }), 'Geschlossen')} onBlur={seal} /> Geschlossen</label>
        </div>
    );
}

/** Fill of an area: colour, procedural pattern or texture asset. Used for selected areas and the area tool. */
/** mapSize: size of the map ({ widthM, heightM }); a region type scales its pattern and soft edge to it. */
export function FillEditor({ fill, onChange, onRelease, textures, mapSize }) {
    const set = (fields, final = true) => {
        onChange({ ...fill, ...fields });
        if (final) onRelease?.();
    };
    // A changed look no longer is the chosen environment type.
    const setLook = (fields, final = true) => set({ ...fields, region: null }, final);
    const chooseRegion = (id) => {
        const region = regionType(id);
        if (region) {
            onChange(regionFill(region, mapSize, fill.opacity ?? 1));
            onRelease?.();
        } else {
            set({ region: null });
        }
    };
    return (
        <div className="mm-form-grid">
            {mapSize && (
                <Field label="Umgebungstyp" hint="Gebiet für Welt- und Regionskarten: Muster und weicher Rand passen sich der Kartengrösse an.">
                    <select value={fill.region ?? ''} onChange={(event) => chooseRegion(event.target.value)}>
                        <option value="">Kein Gebiet</option>
                        {REGION_TYPES.map((region) => <option key={region.id} value={region.id}>{region.label}</option>)}
                    </select>
                </Field>
            )}
            <div className="mm-segmented mm-segmented--small" role="radiogroup" aria-label="Füllung">
                {[[FILL_MODE.COLOR, 'Farbe'], [FILL_MODE.PATTERN, 'Muster'], [FILL_MODE.TEXTURE, 'Textur']].map(([mode, label]) => (
                    <button key={mode} type="button" role="radio" aria-checked={fill.mode === mode} className={fill.mode === mode ? 'is-selected' : ''} onClick={() => setLook({ mode, pattern: fill.pattern ?? { ...DEFAULT_PATTERN_STYLE } })}>
                        {label}
                    </button>
                ))}
            </div>
            {fill.mode === FILL_MODE.COLOR && <Field label="Farbe"><ColorInput value={fill.color} onChange={(color) => setLook({ color })} /></Field>}
            {fill.mode === FILL_MODE.PATTERN && (
                <PatternStyleEditor compact value={fill.pattern ?? DEFAULT_PATTERN_STYLE} onChange={(pattern) => setLook({ pattern }, false)} onRelease={onRelease} />
            )}
            {fill.mode === FILL_MODE.TEXTURE && (
                <>
                    <Field label="Textur" hint={textures.length === 0 ? 'Lade unter «Texturen» in der Bibliothek ein Bild hoch.' : undefined}>
                        <select value={fill.textureAssetId ?? ''} onChange={(event) => set({ textureAssetId: event.target.value ? Number(event.target.value) : null })}>
                            <option value="">Keine</option>
                            {textures.map((texture) => <option key={texture.id} value={texture.id}>{texture.name}</option>)}
                        </select>
                    </Field>
                    <Field label="Wiederholung"><NumberInput value={fill.tileM ?? 2} min={0.1} max={500} unit="m" onChange={(tileM) => set({ tileM })} /></Field>
                </>
            )}
            <Field label="Deckkraft">
                <PercentSlider value={fill.opacity ?? 1} min={0.05} onChange={(opacity) => set({ opacity }, false)} onRelease={onRelease} />
            </Field>
            <Field label="Weicher Rand" hint="Breite des Übergangs zur Umgebung. 0: harte Kante.">
                <NumberInput value={fill.featherM ?? 0} min={0} max={MAX_FEATHER_METERS} unit="m" onChange={(featherM) => set({ featherM })} />
            </Field>
        </div>
    );
}

function AreaFields({ element, library, update, seal, mapSize }) {
    return (
        <>
            <FillEditor
                fill={element.fill}
                mapSize={mapSize}
                textures={library.textures}
                onChange={(fill) => update((current) => ({ ...current, fill }), 'Füllung', 'fill')}
                onRelease={seal}
            />
            <label className="mm-check">
                <input
                    type="checkbox"
                    checked={Boolean(element.stroke)}
                    onChange={(event) => update((current) => ({ ...current, stroke: event.target.checked ? { color: '#2b2118', widthM: 0.2 } : null }), 'Umriss')}
                />
                Umriss
            </label>
            {element.stroke && (
                <div className="mm-form-grid">
                    <Field label="Umrissfarbe"><ColorInput value={element.stroke.color} onChange={(color) => update((current) => ({ ...current, stroke: { ...current.stroke, color } }), 'Umriss')} /></Field>
                    <Field label="Umrissbreite"><NumberInput value={element.stroke.widthM} min={0.01} max={MAX_LINE_METERS} unit="m" onChange={(widthM) => update((current) => ({ ...current, stroke: { ...current.stroke, widthM } }), 'Umriss')} /></Field>
                </div>
            )}
        </>
    );
}

/** Straight cliff stamps to choose for a cliff path; the chosen one stays in the list even when the library lacks it. */
function CliffTileSelect({ value, library, onChange }) {
    const tiles = cliffTileAssets(library.assets);
    return (
        <select value={value ?? ''} onChange={(event) => onChange(Number(event.target.value))}>
            {value != null && !tiles.some((asset) => asset.id === value) && <option value={value}>Unbekannte Klippe</option>}
            {tiles.map((asset) => <option key={asset.id} value={asset.id}>{asset.name}</option>)}
        </select>
    );
}

/** Cliff path: picture, width of the band and the high side (left of the drawing direction). */
function CliffFields({ cliff, library, update }) {
    const setCliff = (fields, label) => update((element) => {
        const next = { ...element.style.cliff, ...fields };
        return { ...element, style: { ...element.style, widthM: next.widthM, cliff: next } };
    }, label);
    return (
        <div className="mm-form-grid">
            <p className="mm-hint">Die Punkte verschiebst du wie bei einem Pfad. Bögen, Ecken und Enden setzt du als Klippen-Stempel dazu.</p>
            <Field label="Klippe"><CliffTileSelect value={cliff.assetId} library={library} onChange={(assetId) => setCliff({ assetId }, 'Klippe')} /></Field>
            <Field label="Breite"><NumberInput value={cliff.widthM} min={MIN_CLIFF_WIDTH_M} max={MAX_CLIFF_WIDTH_M} unit="m" onChange={(widthM) => setCliff({ widthM }, 'Klippenbreite')} /></Field>
            <button type="button" className="mm-button" title="Tauscht die hohe und die tiefe Seite der Klippe"
                    onClick={() => update((element) => ({ ...element, points: reversedPoints(element.points) }), 'Klippenseite wechseln')}>
                Seite wechseln
            </button>
        </div>
    );
}

/** Look of the cave of the rock brush. Its shape changes only with the rock brush. */
function CaveFields({ cave, update }) {
    const setCave = (fields, label) => update((element) => ({ ...element, cave: { ...element.cave, ...fields } }), label);
    return (
        <div className="mm-form-grid">
            <p className="mm-hint">Die Gänge änderst du mit dem Felspinsel: Malen erweitert die Höhle, «Wegnehmen» füllt Fels auf.</p>
            <Field label="Wandfarbe"><ColorInput value={cave.wallColor} onChange={(wallColor) => setCave({ wallColor }, 'Wandfarbe')} /></Field>
            <Field label="Wandstärke"><NumberInput value={cave.wallM} min={0.05} max={MAX_LINE_METERS} unit="m" onChange={(wallM) => setCave({ wallM }, 'Wandstärke')} /></Field>
            <Field label="Fels aussen"><ColorInput value={cave.outsideColor} onChange={(outsideColor) => setCave({ outsideColor }, 'Fels aussen')} /></Field>
            <Field label="Felsstruktur" hint="Steinstruktur auf Fels und Wand, mit Abbruchkante. Aus: flache Farben.">
                <label className="mm-check">
                    <input type="checkbox" checked={isTextured(cave)} onChange={(event) => setCave({ textured: event.target.checked }, 'Felsstruktur')} />
                    Wie Klippen zeichnen
                </label>
            </Field>
        </div>
    );
}

const ROUGH_MODES = [[ROUGH_MODE.CAVE, 'Höhle'], [ROUGH_MODE.TERRAIN, 'Gelände'], [ROUGH_MODE.CLIFF, 'Klippe']];

function RoughModeSwitch({ rough, setRough }) {
    return (
        <div className="mm-segmented mm-segmented--small" role="radiogroup" aria-label="Felspinsel">
            {ROUGH_MODES.map(([mode, label]) => (
                <button key={mode} type="button" role="radio" aria-checked={rough.mode === mode} className={rough.mode === mode ? 'is-selected' : ''} onClick={() => setRough({ mode })}>{label}</button>
            ))}
        </div>
    );
}

/** Options of the rock brush: cave (walls, rock outside), a rough terrain piece with the fill of the area tool, or a cliff. */
function RoughOptions({ settings, set, library, mapSize }) {
    const rough = settings.rough;
    const setRough = (fields) => set({ rough: { ...rough, ...fields } });
    const cave = rough.mode === ROUGH_MODE.CAVE;
    if (rough.mode === ROUGH_MODE.CLIFF) return <CliffOptions rough={rough} setRough={setRough} library={library} />;
    return (
        <>
            <h3 className="mm-panel-title">Felspinsel</h3>
            <RoughModeSwitch rough={rough} setRough={setRough} />
            <p className="mm-hint">
                {cave
                    ? 'Ziehen malt einen Gang. Die Wände folgen der Linie ungefähr; ausserhalb der Höhle ist Fels (schwarz). Neue Gänge verbinden sich mit der Höhle der Ebene.'
                    : 'Ziehen malt ein Geländestück (zum Beispiel Felsen oder Gefälle) mit rauem Rand, in der Füllung unten.'}
            </p>
            <div className="mm-form-grid">
                <Field label="Breite"><NumberInput value={rough.widthM} min={MIN_ROUGH_WIDTH} max={MAX_ROUGH_WIDTH} unit="m" onChange={(widthM) => setRough({ widthM })} /></Field>
                <Field label="Rauheit" hint="0: glatter Rand. Hoch: der Rand weicht stark von der Linie ab.">
                    <PercentSlider value={rough.roughness} min={0} max={1} onChange={(roughness) => setRough({ roughness })} />
                </Field>
                {cave && (
                    <label className="mm-check" title="Der Strich füllt Fels auf, statt einen Gang zu öffnen">
                        <input type="checkbox" checked={rough.erase} onChange={(event) => setRough({ erase: event.target.checked })} /> Wegnehmen
                    </label>
                )}
            </div>
            {!cave && (
                <>
                    <FillEditor fill={settings.areaFill} textures={library.textures} mapSize={mapSize} onChange={(areaFill) => set({ areaFill })} />
                    <label className="mm-check"><input type="checkbox" checked={settings.areaStroke} onChange={(event) => set({ areaStroke: event.target.checked })} /> Mit Umriss</label>
                </>
            )}
        </>
    );
}

/** Rock brush, mode "Klippe": the mode switch stays on top (RoughModeSwitch), the cliff fields below. */
function CliffOptions({ rough, setRough, library }) {
    const fallback = cliffTileAssets(library.assets)[0]?.id ?? null;
    return (
        <>
            <h3 className="mm-panel-title">Felspinsel</h3>
            <RoughModeSwitch rough={rough} setRough={setRough} />
            <p className="mm-hint">
                Ziehen zeichnet eine Hangkante mit dem Bild der geraden Klippe. Die hohe Seite liegt links der Zeichenrichtung;
                «Seite wechseln» an der gewählten Klippe dreht sie um.
            </p>
            <div className="mm-form-grid">
                <Field label="Klippe"><CliffTileSelect value={rough.cliffAssetId ?? fallback} library={library} onChange={(cliffAssetId) => setRough({ cliffAssetId })} /></Field>
                <Field label="Breite"><NumberInput value={roughStrokeWidth(rough)} min={MIN_CLIFF_WIDTH_M} max={MAX_CLIFF_WIDTH_M} unit="m" onChange={(cliffWidthM) => setRough({ cliffWidthM })} /></Field>
            </div>
        </>
    );
}

const DEFAULT_PRESSURE_FACTOR = 0.3;

/** Pen pressure of a tip brush: size and opacity without pressure (full values at full pressure). Mouse: no effect. */
function PressureFields({ brush, setBrush }) {
    const active = usesPressure(brush);
    return (
        <>
            <label className="mm-check" title="Mit einem Grafikstift: leichter Druck malt kleiner und blasser. Die Maus malt immer voll.">
                <input type="checkbox" checked={active} onChange={() => setBrush(active
                    ? { pressureSize: null, pressureOpacity: null }
                    : { pressureSize: DEFAULT_PRESSURE_FACTOR, pressureOpacity: null })} />
                Stiftdruck nutzen
            </label>
            {active && (
                <>
                    <Field label="Grösse ohne Druck" hint="Teil der Pinselgrösse"><PercentSlider value={brush.pressureSize ?? 1} min={0} max={1} onChange={(pressureSize) => setBrush({ pressureSize })} /></Field>
                    <Field label="Deckkraft ohne Druck" hint="Teil der Deckkraft"><PercentSlider value={brush.pressureOpacity ?? 1} min={0} max={1} onChange={(pressureOpacity) => setBrush({ pressureOpacity })} /></Field>
                </>
            )}
        </>
    );
}

function StrokeFields({ brush, update, seal }) {
    const setBrush = (fields, label, mergeKey) => update((element) => ({ ...element, brush: { ...element.brush, ...fields } }), label, mergeKey);
    return (
        <div className="mm-form-grid">
            {brush.mode === BRUSH_MODE.TIP && <Field label="Farbe"><ColorInput value={brush.color} onChange={(color) => setBrush({ color }, 'Farbe')} /></Field>}
            {brush.mode === BRUSH_MODE.PATTERN && <PatternStyleEditor compact value={brush.pattern ?? DEFAULT_PATTERN_STYLE} onChange={(pattern) => setBrush({ pattern }, 'Muster', 'pattern')} onRelease={seal} />}
            {brush.mode === BRUSH_MODE.BLEND && <p className="mm-hint">Verblendet die Ebene: Die Ebene darunter scheint hier durch.</p>}
            {brush.mode === BRUSH_MODE.SOFTEN && <p className="mm-hint">Zeichnet weich, was unter dem Strich liegt.</p>}
            <Field label="Pinselgrösse"><NumberInput value={brush.sizeM} min={MIN_BRUSH_METERS} max={MAX_BRUSH_METERS} unit="m" onChange={(sizeM) => setBrush({ sizeM }, 'Pinselgrösse')} /></Field>
            <Field label={brush.mode === BRUSH_MODE.BLEND || brush.mode === BRUSH_MODE.SOFTEN ? 'Stärke' : 'Deckkraft'}><PercentSlider value={brush.opacity} min={0.05} onChange={(opacity) => setBrush({ opacity }, 'Deckkraft', 'opacity')} onRelease={seal} /></Field>
        </div>
    );
}

function NoteFields({ note, update, seal }) {
    return (
        <div className="mm-form-grid">
            <Field label="Text" hint="Notizen sind nur für dich. Sie zählen nicht für die Generierung.">
                <textarea rows={4} value={note.text} autoFocus onChange={(event) => update((element) => ({ ...element, text: event.target.value }), 'Notiz', 'text')} onBlur={seal} />
            </Field>
            <Field label="Farbe"><ColorInput value={note.color} onChange={(color) => update((element) => ({ ...element, color }), 'Farbe')} /></Field>
        </div>
    );
}

function ToolOptions({ tool, settings, setSettings, library, armedAsset, mapSize }) {
    const set = (fields) => setSettings((current) => ({ ...current, ...fields }));
    const setBrush = (fields) => setSettings((current) => ({ ...current, brush: { ...current.brush, ...fields } }));
    const brushAsset = library.byId.get(settings.brush.assetId);
    const blend = settings.brush.mode === BRUSH_MODE.BLEND;
    const soften = settings.brush.mode === BRUSH_MODE.SOFTEN;
    return (
        <div className="mm-properties">
            {tool === TOOL.STAMP && (
                <>
                    <h3 className="mm-panel-title">Stempel</h3>
                    {armedAsset
                        ? <p>«{armedAsset.name}»: Klick auf die Karte setzt den Stempel. Mehrere Klicks setzen mehrere. Esc beendet.</p>
                        : <p className="mm-muted">Wähle in der Bibliothek ein Asset, oder ziehe es direkt auf die Karte.</p>}
                </>
            )}
            {tool === TOOL.ROUGH && <RoughOptions settings={settings} set={set} library={library} mapSize={mapSize} />}
            {tool === TOOL.STAMP_BRUSH && <StampBrushOptions settings={settings.stampBrush} setSettings={setSettings} library={library} />}
            {(tool === TOOL.PATH || tool === TOOL.AREA) && (
                <>
                    <h3 className="mm-panel-title">{tool === TOOL.PATH ? 'Pfad' : 'Fläche'}</h3>
                    {tool === TOOL.PATH && (
                        <div className="mm-form-grid">
                            <Field label="Art">
                                <select value={settings.pathRole} onChange={(event) => {
                                    const role = pathRole(event.target.value);
                                    set({ pathRole: role.id, pathColor: role.color, pathWidthM: role.widthM });
                                }}>
                                    {PATH_ROLES.map((role) => <option key={role.id} value={role.id}>{role.label}</option>)}
                                </select>
                            </Field>
                            {settings.pathRole === PATH_ROLE.ROAD && (
                                <RoadTexturePicker value={settings.pathTexture} onChange={(pathTexture) => set({ pathTexture })} />
                            )}
                            <Field label="Farbe"><ColorInput value={settings.pathColor} onChange={(pathColor) => set({ pathColor })} /></Field>
                            <Field label="Breite"><NumberInput value={settings.pathWidthM} min={0.01} max={MAX_LINE_METERS} unit="m" onChange={(pathWidthM) => set({ pathWidthM })} /></Field>
                            <label className="mm-check"><input type="checkbox" checked={settings.pathDashed} onChange={(event) => set({ pathDashed: event.target.checked })} /> Gestrichelt</label>
                            <label className="mm-check" title="Die Linie endet genau am Endpunkt, mit eckigen Ecken (lose Mauerstücke)">
                                <input type="checkbox" checked={settings.pathSquareEnds} onChange={(event) => set({ pathSquareEnds: event.target.checked })} /> Eckige Enden
                            </label>
                        </div>
                    )}
                    {tool === TOOL.AREA && (
                        <>
                            <ShapePicker value={settings.areaShape} onChange={(areaShape) => set({ areaShape })} withLine={false} freeLabel="Punkte" />
                            <FillEditor fill={settings.areaFill} textures={library.textures} mapSize={mapSize} onChange={(areaFill) => set({ areaFill })} />
                            <label className="mm-check"><input type="checkbox" checked={settings.areaStroke} onChange={(event) => set({ areaStroke: event.target.checked })} /> Mit Umriss</label>
                        </>
                    )}
                    <Field label="Ecken abrunden">
                        <PercentSlider value={(tool === TOOL.PATH ? settings.pathRound : settings.areaRound) ?? 0} min={0} max={1}
                            onChange={(round) => set(tool === TOOL.PATH ? { pathRound: round } : { areaRound: round })} />
                    </Field>
                    <p className="mm-hint">
                        {tool === TOOL.AREA && settings.areaShape !== DRAW_SHAPE.FREE
                            ? 'Ziehen zeichnet die Form. Shift macht sie gleichmässig (Quadrat, Kreis).'
                            : 'Klicken setzt Punkte. Doppelklick oder Enter beendet. Mit Raster rasten die Punkte an den Ecken ein; Alt schaltet das kurz aus.'}
                    </p>
                </>
            )}
            {tool === TOOL.BRUSH && (
                <>
                    <h3 className="mm-panel-title">Pinsel</h3>
                    <ShapePicker value={settings.brushShape} onChange={(brushShape) => set({ brushShape })} withLine freeLabel="Frei" />
                    <p className="mm-hint">Ctrl beim Ziehen malt eine gerade Linie. Shift macht Formen gleichmässig.</p>
                    <div className="mm-segmented mm-segmented--small" role="radiogroup" aria-label="Pinselart">
                        <button type="button" role="radio" aria-checked={settings.brush.mode === BRUSH_MODE.TIP} className={settings.brush.mode === BRUSH_MODE.TIP ? 'is-selected' : ''} onClick={() => setBrush({ mode: BRUSH_MODE.TIP })}>Spitze</button>
                        <button type="button" role="radio" aria-checked={settings.brush.mode === BRUSH_MODE.PATTERN} className={settings.brush.mode === BRUSH_MODE.PATTERN ? 'is-selected' : ''} onClick={() => setBrush({ mode: BRUSH_MODE.PATTERN })}>Muster</button>
                        <button type="button" role="radio" aria-checked={blend} className={blend ? 'is-selected' : ''} onClick={() => setBrush({ mode: BRUSH_MODE.BLEND })} title="Macht die aktive Ebene durchsichtig, wo du malst">Verblenden</button>
                        <button type="button" role="radio" aria-checked={soften} className={soften ? 'is-selected' : ''} onClick={() => setBrush({ mode: BRUSH_MODE.SOFTEN })} title="Zeichnet Übergänge weich">Weichzeichnen</button>
                    </div>
                    {soften && (
                        <p className="mm-hint">
                            Weichzeichnen verwischt, was unter dem Strich liegt: Übergänge zwischen Flächen werden weich. Der Strich wirkt auf
                            die Ebenen darunter und auf Elemente, die vor ihm in der Ebene liegen. «Stärke» bestimmt, wie stark er verwischt.
                        </p>
                    )}
                    {blend && (
                        <p className="mm-hint">
                            Verblenden macht die aktive Ebene dort durchsichtig, wo du malst. Die Ebene darunter scheint durch.
                            Eine weiche Spitze («Weich rund») gibt einen weichen Übergang. Der Strich wirkt nur auf Elemente, die vor ihm in der Ebene liegen.
                        </p>
                    )}
                    <div className="mm-form-grid">
                        {settings.brush.mode !== BRUSH_MODE.PATTERN && !soften ? (
                            <>
                                <Field label="Spitze" hint="Weitere Spitzen: Bibliothek, Bereich «Pinsel».">
                                    <select value={settings.brush.assetId ?? ''} onChange={(event) => {
                                        const asset = library.byId.get(Number(event.target.value));
                                        setBrush({
                                            assetId: asset ? asset.id : null, spacing: asset?.brushSpacing ?? settings.brush.spacing,
                                            pressureSize: asset?.brushPressureSize ?? null, pressureOpacity: asset?.brushPressureOpacity ?? null,
                                        });
                                    }}>
                                        <option value="">Runde Linie</option>
                                        {library.brushes.map((brush) => <option key={brush.id} value={brush.id}>{brush.name}</option>)}
                                    </select>
                                </Field>
                                {!blend && <Field label="Farbe"><ColorInput value={settings.brush.color} onChange={(color) => setBrush({ color })} /></Field>}
                                {brushAsset && <Field label="Abstand der Abdrücke" hint="Teil der Pinselgrösse"><PercentSlider value={settings.brush.spacing} min={0.02} max={2} onChange={(spacing) => setBrush({ spacing })} /></Field>}
                                {brushAsset && !blend && <PressureFields brush={settings.brush} setBrush={setBrush} />}
                            </>
                        ) : !soften && (
                            <PatternStyleEditor compact value={settings.brush.pattern} onChange={(pattern) => setBrush({ pattern })} />
                        )}
                        <Field label="Pinselgrösse"><NumberInput value={settings.brush.sizeM} min={MIN_BRUSH_METERS} max={MAX_BRUSH_METERS} unit="m" onChange={(sizeM) => setBrush({ sizeM })} /></Field>
                        <Field label={blend || soften ? 'Stärke' : 'Deckkraft'}><PercentSlider value={settings.brush.opacity} min={0.05} onChange={(opacity) => setBrush({ opacity })} /></Field>
                    </div>
                </>
            )}
            {tool === TOOL.NOTE && (
                <>
                    <h3 className="mm-panel-title">Notiz</h3>
                    <p>Klick auf die Karte setzt eine Notiz. Den Text änderst du danach hier.</p>
                    <Field label="Farbe"><ColorInput value={settings.noteColor} onChange={(noteColor) => set({ noteColor })} /></Field>
                </>
            )}
        </div>
    );
}

/** Surface of a road: plain colour or one of the road textures, with a small preview each. */
function RoadTexturePicker({ value, onChange }) {
    const choices = [{ id: null, label: 'Farbe', preview: null }, ...ROAD_TEXTURES.map((texture) => ({ ...texture, preview: patternPreviewUrl(texture.style) }))];
    return (
        <Field label="Belag">
            <div className="mm-preset-grid mm-road-textures" role="radiogroup" aria-label="Belag">
                {choices.map((choice) => (
                    <button key={choice.id ?? 'plain'} type="button" role="radio" aria-checked={value === choice.id} className={`mm-preset ${value === choice.id ? 'is-selected' : ''}`} onClick={() => onChange(choice.id)}>
                        {choice.preview
                            ? <img className="mm-swatch" src={choice.preview} alt="" width={40} height={40} />
                            : <span className="mm-swatch mm-road-textures__plain" />}
                        {choice.label}
                    </button>
                ))}
            </div>
        </Field>
    );
}

const MAX_BRUSH_RADIUS_METERS = 100;
const MIN_BRUSH_RADIUS_METERS = 0.5;
const LISTED_BRUSH_STAMPS = 4;

/** Options of the stamp brush: preset, radius, density, size range, rotation and mirror. */
function StampBrushOptions({ settings, setSettings, library }) {
    const set = (fields) => setSettings((current) => ({ ...current, stampBrush: { ...current.stampBrush, ...fields } }));
    const preset = stampBrushPreset(settings.presetId);
    const stamps = presetAssets(preset, library.assets);
    const names = [...new Set(stamps.map((asset) => asset.name))];
    return (
        <>
            <h3 className="mm-panel-title">Stempelpinsel</h3>
            <p className="mm-hint">Ziehen streut Stempel. Ein Zug ist ein Schritt für Rückgängig. Nochmals darüber ziehen füllt nur Lücken.</p>
            <div className="mm-form-grid">
                <Field label="Vorlage">
                    <select value={preset.id} onChange={(event) => set({ presetId: event.target.value })}>
                        {STAMP_BRUSH_PRESETS.map((entry) => <option key={entry.id} value={entry.id}>{entry.label}</option>)}
                    </select>
                </Field>
                {stamps.length === 0
                    ? <p className="mm-hint">Die Bibliothek hat keine passenden Stempel für diese Vorlage.</p>
                    : <p className="mm-hint">{stamps.length} Stempel: {names.slice(0, LISTED_BRUSH_STAMPS).join(', ')}{names.length > LISTED_BRUSH_STAMPS ? ' …' : ''}</p>}
                <Field label="Pinselradius">
                    <NumberInput value={settings.radiusM} min={MIN_BRUSH_RADIUS_METERS} max={MAX_BRUSH_RADIUS_METERS} unit="m" onChange={(radiusM) => set({ radiusM })} />
                </Field>
                <Field label="Dichte" hint="100 % = Abstand der Vorlage">
                    <PercentSlider value={settings.density} min={MIN_DENSITY} max={MAX_DENSITY} onChange={(density) => set({ density })} />
                </Field>
                <Field label="Kleinste Grösse" hint="Anteil am erlaubten Grössenbereich des Stempels">
                    <PercentSlider value={settings.sizeMin} min={0} max={1} onChange={(sizeMin) => set({ sizeMin, sizeMax: Math.max(sizeMin, settings.sizeMax) })} />
                </Field>
                <Field label="Grösste Grösse">
                    <PercentSlider value={settings.sizeMax} min={0} max={1} onChange={(sizeMax) => set({ sizeMax, sizeMin: Math.min(sizeMax, settings.sizeMin) })} />
                </Field>
                <label className="mm-check"><input type="checkbox" checked={settings.randomRotation} onChange={(event) => set({ randomRotation: event.target.checked })} /> Zufällig drehen</label>
                <label className="mm-check"><input type="checkbox" checked={settings.randomMirror} onChange={(event) => set({ randomMirror: event.target.checked })} /> Zufällig spiegeln</label>
            </div>
        </>
    );
}

/** Shape of the brush or area tool. */
function ShapePicker({ value, onChange, withLine, freeLabel }) {
    const shapes = DRAW_SHAPES.filter((shape) => withLine || shape.id !== DRAW_SHAPE.LINE);
    return (
        <Field label="Form">
            <div className="mm-segmented mm-segmented--small mm-segmented--wrap" role="radiogroup" aria-label="Form">
                {shapes.map((shape) => (
                    <button key={shape.id} type="button" role="radio" aria-checked={value === shape.id} className={value === shape.id ? 'is-selected' : ''} onClick={() => onChange(shape.id)}>
                        {shape.id === DRAW_SHAPE.FREE ? freeLabel : shape.label}
                    </button>
                ))}
            </div>
        </Field>
    );
}

const SHORTCUTS = [
    ['V', 'Auswählen'], ['H oder Leertaste', 'Verschieben der Ansicht'], ['S', 'Stempel'], ['L', 'Pfad'], ['F', 'Fläche'],
    ['B', 'Pinsel'], ['K', 'Stempelpinsel'], ['W', 'Felspinsel'], ['N', 'Notiz'], ['Ctrl+Z / Ctrl+Y', 'Rückgängig / Wiederholen'], ['Entf', 'Löschen'], ['Ctrl+D', 'Duplizieren'],
    ['Pfeiltasten', 'Bewegen (Shift: weiter)'], ['R', 'Stempel drehen'], ['M', 'Stempel spiegeln'], ['Ctrl+A', 'Alles in der Ebene'], ['0', 'Ganze Karte zeigen'],
    ['Mausrad', 'Zoom'], ['Mittlere Maustaste', 'Ansicht ziehen'], ['Ctrl + Ziehen', 'Pinsel: gerade Linie'],
];

function MapOverview({ editor, onOpenSettings }) {
    const { document, map } = editor;
    const count = document.layers.reduce((sum, layer) => sum + layer.elements.length, 0);
    return (
        <div className="mm-properties">
            <h3 className="mm-panel-title">Karte</h3>
            <p>{formatMeters(document.size.widthM)} × {formatMeters(document.size.heightM)} · {count} Elemente · {document.layers.length} Ebenen</p>
            {map && !editor.readOnly && (
                <button type="button" className="mm-button" onClick={onOpenSettings}><Settings size={16} aria-hidden="true" /> Karteneinstellungen</button>
            )}
            <h4 className="mm-subtitle">Tastenkürzel</h4>
            <dl className="mm-shortcuts">
                {SHORTCUTS.map(([keys, label]) => (
                    <div key={keys}><dt><kbd>{keys}</kbd></dt><dd>{label}</dd></div>
                ))}
            </dl>
        </div>
    );
}
