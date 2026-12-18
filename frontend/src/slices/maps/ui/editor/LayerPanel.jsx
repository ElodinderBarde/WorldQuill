import { useState } from 'react';
import {
    ArrowDown, ArrowUp, ChevronDown, ChevronRight, Eye, EyeOff, Grid3x3, Layers, Lock, LockOpen, Merge, Mountain, Plus, StickyNote, Trash2,
    TreePine,
} from 'lucide-react';

import { newId } from '../../framework/newId.js';
import { DEFAULT_CELL_METERS, GRID_SHAPE } from '../../usecase/grid.js';
import { addLayer, changeLayer, changeSetting, deleteLayer, mergeLayerDown, reorderLayersCommand } from '../../usecase/history.js';
import {
    hiddenByLevel, layerGroups, levelName, nextVisibility, swapPartnerIndex, toggleLevelHidden, usedLevels,
} from '../../usecase/levels.js';
import { LAYER_KIND_LABEL, VISIBILITY_LABEL } from '../../usecase/mapLabels.js';
import {
    ABOVE_MODE, createLayer, LAYER_KIND, MAX_LEVEL, MIN_LEVEL, mergeTarget, setActiveLayer, VISIBILITY,
} from '../../usecase/mapDocument.js';
import { DEFAULT_GRID_STYLE, MAX_CELL_METERS, MIN_CELL_METERS } from '../../usecase/mapWizard.js';
import { ColorInput, ConfirmDialog, Field, NumberInput, PercentSlider } from '../common/Controls.jsx';

const KIND_ICON = { TERRAIN: Mountain, OBJECTS: TreePine, GRID: Grid3x3, NOTES: StickyNote };

/**
 * Layers and height levels. The list shows one group per level (top level first, the top layer first inside), the
 * grid apart. The eye of a level hides all its layers (stored in the map, levels.hidden). Every layer lies on one
 * level; only layers of the active level can be edited, levels above appear transparent or hidden.
 */
export default function LayerPanel({ editor }) {
    const { document, run, changeSilently, readOnly, seal } = editor;
    const [toDelete, setToDelete] = useState(null);
    const [newKind, setNewKind] = useState(LAYER_KIND.OBJECTS);
    // Collapsed level groups: a view setting of this panel, not part of the map.
    const [collapsedLevels, setCollapsedLevels] = useState([]);
    const levels = usedLevels(document);
    const active = editor.activeLayer;
    const { grids, groups } = layerGroups(document);

    const change = (layer, fields, label, mergeKey = null) => {
        const before = Object.fromEntries(Object.keys(fields).map((key) => [key, layer[key]]));
        run(changeLayer(layer.id, before, fields, label, mergeKey));
    };

    const move = (layer, step) => {
        const ids = document.layers.map((entry) => entry.id);
        const target = swapPartnerIndex(document.layers, layer.id, step);
        if (target < 0) return;
        const index = ids.indexOf(layer.id);
        const after = [...ids];
        [after[index], after[target]] = [after[target], after[index]];
        run(reorderLayersCommand(ids, after));
    };

    const toggleCollapsed = (level) => setCollapsedLevels((current) => (current.includes(level)
        ? current.filter((entry) => entry !== level) : [...current, level]));

    const renderLayer = (layer) => {
        const Icon = KIND_ICON[layer.kind] ?? Layers;
        const isActive = layer.id === active?.id;
        const otherLevel = layer.level !== document.levels.active;
        const levelHidden = hiddenByLevel(layer, document.levels);
        return (
            <li key={layer.id} className={`mm-layer ${isActive ? 'is-active' : ''} ${otherLevel ? 'is-other-level' : ''} ${levelHidden ? 'is-level-hidden' : ''}`}>
                <button
                    type="button"
                    className="mm-icon-button mm-icon-button--small"
                    onClick={() => change(layer, { visibility: nextVisibility(layer.visibility) }, 'Sichtbarkeit')}
                    title={`${VISIBILITY_LABEL[layer.visibility]} (klicken wechselt)`}
                    aria-label={`Sichtbarkeit: ${VISIBILITY_LABEL[layer.visibility]}`}
                    disabled={readOnly}
                >
                    {layer.visibility === VISIBILITY.HIDDEN ? <EyeOff size={15} /> : <Eye size={15} className={layer.visibility === VISIBILITY.PARTIAL ? 'is-partial' : ''} />}
                </button>
                <button type="button" className="mm-layer__name" onClick={() => changeSilently((current) => setActiveLayer(current, layer.id))} title={`${layer.name} · ${LAYER_KIND_LABEL[layer.kind]} · ${levelName(layer.level)}`}>
                    <Icon size={15} aria-hidden="true" />
                    <span>{layer.name}</span>
                    {layer.kind === LAYER_KIND.GRID && layer.level !== 0 && <span className="mm-badge mm-badge--small">{layer.level > 0 ? `+${layer.level}` : layer.level}</span>}
                    {layer.kind !== LAYER_KIND.GRID && <span className="mm-layer__count">{layer.elements.length}</span>}
                </button>
                <button type="button" className="mm-icon-button mm-icon-button--small" onClick={() => change(layer, { locked: !layer.locked }, layer.locked ? 'Entsperren' : 'Sperren')} title={layer.locked ? 'Gesperrt (klicken entsperrt)' : 'Sperren'} aria-pressed={layer.locked} disabled={readOnly}>
                    {layer.locked ? <Lock size={15} /> : <LockOpen size={15} />}
                </button>
                <button type="button" className="mm-icon-button mm-icon-button--small" onClick={() => move(layer, 1)} disabled={readOnly || swapPartnerIndex(document.layers, layer.id, 1) < 0} title="Nach oben" aria-label="Nach oben"><ArrowUp size={15} /></button>
                <button type="button" className="mm-icon-button mm-icon-button--small" onClick={() => move(layer, -1)} disabled={readOnly || swapPartnerIndex(document.layers, layer.id, -1) < 0} title="Nach unten" aria-label="Nach unten"><ArrowDown size={15} /></button>
            </li>
        );
    };

    const add = () => {
        const count = document.layers.filter((layer) => layer.kind === newKind).length;
        const layer = createLayer({
            id: newId(),
            name: `${LAYER_KIND_LABEL[newKind]}${count ? ` ${count + 1}` : ''}`,
            kind: newKind,
            level: document.levels.active,
            grid: newKind === LAYER_KIND.GRID ? { shape: GRID_SHAPE.SQUARE, cellM: DEFAULT_CELL_METERS, snap: true, ...DEFAULT_GRID_STYLE } : null,
        });
        const activeIndex = document.layers.findIndex((entry) => entry.id === active?.id);
        run(addLayer(layer, activeIndex + 1));
    };

    const setActiveLevel = (level) => changeSilently((current) => {
        const onLevel = [...current.layers].reverse().find((layer) => layer.level === level && layer.kind !== LAYER_KIND.GRID);
        return { ...current, levels: { ...current.levels, active: level }, activeLayerId: onLevel?.id ?? current.activeLayerId };
    });

    return (
        <div className="mm-layers">
            <div className="mm-levels">
                <Field label="Höhenstufe" hint="Nur Ebenen dieser Stufe lassen sich bearbeiten.">
                    <div className="mm-row">
                        <button type="button" className="mm-icon-button" disabled={document.levels.active <= MIN_LEVEL} onClick={() => setActiveLevel(document.levels.active - 1)} title="Eine Stufe tiefer" aria-label="Eine Stufe tiefer"><ArrowDown size={16} /></button>
                        <select value={document.levels.active} onChange={(event) => setActiveLevel(Number(event.target.value))}>
                            {Array.from({ length: MAX_LEVEL - MIN_LEVEL + 1 }, (_, i) => MAX_LEVEL - i).map((level) => (
                                <option key={level} value={level}>{levelName(level)}{levels.includes(level) ? '' : ' (leer)'}</option>
                            ))}
                        </select>
                        <button type="button" className="mm-icon-button" disabled={document.levels.active >= MAX_LEVEL} onClick={() => setActiveLevel(document.levels.active + 1)} title="Eine Stufe höher" aria-label="Eine Stufe höher"><ArrowUp size={16} /></button>
                    </div>
                </Field>
                <label className="mm-check">
                    <input
                        type="checkbox"
                        checked={document.levels.above === ABOVE_MODE.HIDDEN}
                        disabled={readOnly}
                        onChange={(event) => {
                            const after = { ...document.levels, above: event.target.checked ? ABOVE_MODE.HIDDEN : ABOVE_MODE.PARTIAL };
                            run(changeSetting('levels', document.levels, after, 'Höhere Stufen'));
                        }}
                    />
                    Höhere Stufen ausblenden (sonst transparent)
                </label>
            </div>

            <ul className="mm-layer-list">
                {grids.map(renderLayer)}
                {groups.map((group) => {
                    const collapsed = collapsedLevels.includes(group.level);
                    return (
                        <li key={`level-${group.level}`} className="mm-level-group">
                            <div className={`mm-level-header ${group.active ? 'is-active' : ''} ${group.hidden ? 'is-hidden' : ''}`}>
                                <button type="button" className="mm-icon-button mm-icon-button--small" onClick={() => toggleCollapsed(group.level)}
                                        aria-expanded={!collapsed} title={collapsed ? 'Aufklappen' : 'Zuklappen'} aria-label={`${group.name} ${collapsed ? 'aufklappen' : 'zuklappen'}`}>
                                    {collapsed ? <ChevronRight size={15} /> : <ChevronDown size={15} />}
                                </button>
                                <button
                                    type="button"
                                    className="mm-icon-button mm-icon-button--small"
                                    onClick={() => run(changeSetting('levels', document.levels, toggleLevelHidden(document.levels, group.level), group.hidden ? 'Höhenstufe einblenden' : 'Höhenstufe ausblenden'))}
                                    title={group.hidden ? 'Höhenstufe ausgeblendet (klicken blendet ihre Ebenen ein)' : 'Alle Ebenen dieser Stufe ausblenden'}
                                    aria-label={`${group.name}: ${group.hidden ? 'einblenden' : 'ausblenden'}`}
                                    aria-pressed={group.hidden}
                                    disabled={readOnly}
                                >
                                    {group.hidden ? <EyeOff size={15} /> : <Eye size={15} />}
                                </button>
                                <button type="button" className="mm-level-header__name" onClick={() => setActiveLevel(group.level)}
                                        title={group.active ? 'Aktive Höhenstufe' : 'Diese Höhenstufe bearbeiten'}>
                                    <span>{group.name}</span>
                                    <span className="mm-layer__count">{group.layers.length > 0 ? group.layers.length : 'leer'}</span>
                                </button>
                            </div>
                            {!collapsed && group.layers.length > 0 && (
                                <ul className="mm-layer-list mm-layer-list--nested">{group.layers.map(renderLayer)}</ul>
                            )}
                        </li>
                    );
                })}
            </ul>

            {!readOnly && (
                <div className="mm-row mm-layers__add">
                    <select value={newKind} onChange={(event) => setNewKind(event.target.value)} aria-label="Art der neuen Ebene">
                        {Object.values(LAYER_KIND).map((kind) => <option key={kind} value={kind}>{LAYER_KIND_LABEL[kind]}</option>)}
                    </select>
                    <button type="button" className="mm-button" onClick={add}><Plus size={16} aria-hidden="true" /> Ebene</button>
                </div>
            )}

            {active && !readOnly && (
                <ActiveLayerSettings
                    layer={active}
                    change={change}
                    seal={seal}
                    onDelete={() => setToDelete(active)}
                    canDelete={document.layers.length > 1}
                    mergeBelow={mergeTarget(document, active.id)}
                    onMerge={(below) => run(mergeLayerDown(active, below, document.layers.indexOf(active), document.activeLayerId))}
                />
            )}

            {toDelete && (
                <ConfirmDialog
                    title="Ebene löschen"
                    text={`Die Ebene «${toDelete.name}» mit ${toDelete.elements.length} Elementen löschen? Rückgängig (Ctrl+Z) stellt sie wieder her.`}
                    confirmLabel="Löschen"
                    danger
                    onCancel={() => setToDelete(null)}
                    onConfirm={() => {
                        run(deleteLayer(toDelete, document.layers.indexOf(toDelete), document.activeLayerId));
                        setToDelete(null);
                    }}
                />
            )}
        </div>
    );
}

function ActiveLayerSettings({ layer, change, seal, onDelete, canDelete, mergeBelow, onMerge }) {
    const grid = layer.grid;
    const setGrid = (fields, mergeKey = null) => change(layer, { grid: { ...grid, ...fields } }, 'Raster ändern', mergeKey);
    return (
        <details className="mm-details" open>
            <summary>Ebene «{layer.name}»</summary>
            <div className="mm-form-grid">
                <Field label="Name">
                    <input type="text" value={layer.name} maxLength={60} onChange={(event) => change(layer, { name: event.target.value }, 'Ebene umbenennen', `name-${layer.id}`)} onBlur={seal} />
                </Field>
                <Field label="Höhenstufe" hint="Brücken, Dächer und Obergeschosse liegen höher, Keller tiefer.">
                    <select value={layer.level} onChange={(event) => change(layer, { level: Number(event.target.value) }, 'Höhenstufe ändern')}>
                        {Array.from({ length: MAX_LEVEL - MIN_LEVEL + 1 }, (_, i) => MAX_LEVEL - i).map((level) => <option key={level} value={level}>{levelName(level)}</option>)}
                    </select>
                </Field>
                {grid && (
                    <>
                        <Field label="Rasterform">
                            <select value={grid.shape} onChange={(event) => setGrid({ shape: event.target.value })}>
                                <option value={GRID_SHAPE.SQUARE}>Quadrate</option>
                                <option value={GRID_SHAPE.HEX}>Sechsecke</option>
                            </select>
                        </Field>
                        <Field label="Feldgrösse">
                            <NumberInput value={grid.cellM} min={MIN_CELL_METERS} max={MAX_CELL_METERS} unit="m" onChange={(cellM) => setGrid({ cellM })} />
                        </Field>
                        <Field label="Linienfarbe">
                            <ColorInput value={grid.color} onChange={(color) => setGrid({ color })} />
                        </Field>
                        <Field label="Deckkraft">
                            <PercentSlider value={grid.opacity} min={0.05} onChange={(opacity) => setGrid({ opacity }, `grid-opacity-${layer.id}`)} onRelease={seal} />
                        </Field>
                        <label className="mm-check">
                            <input type="checkbox" checked={grid.snap} onChange={(event) => setGrid({ snap: event.target.checked })} />
                            Einrasten (Alt beim Zeichnen schaltet es kurz aus)
                        </label>
                    </>
                )}
                {mergeBelow && (
                    <button type="button" className="mm-button" onClick={() => onMerge(mergeBelow)}
                        title={`Alle Elemente kommen in «${mergeBelow.name}», über deren Elemente. Ctrl+Z macht es rückgängig.`}>
                        <Merge size={16} aria-hidden="true" /> Mit «{mergeBelow.name}» zusammenführen
                    </button>
                )}
                <button type="button" className="mm-button mm-button--danger" onClick={onDelete} disabled={!canDelete}>
                    <Trash2 size={16} aria-hidden="true" /> Ebene löschen
                </button>
            </div>
        </details>
    );
}
