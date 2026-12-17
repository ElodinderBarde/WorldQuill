import { useState } from 'react';
import { NO_LAYER_KEY, NO_LAYER_NAME, layerKey } from '../adapter/mapLayerView.js';
import { flagIcon, flagLabel } from '../adapter/mapMarkerView.js';

const MAX_NAME_LENGTH = 40;
const NEW_LAYER = { name: '' };

/** Name of a new or renamed layer. */
function LayerNameForm({ layer, busy, onSave, onCancel }) {
    const [name, setName] = useState(layer.name ?? '');
    const valid = name.trim().length > 0;
    return (
        <form className="map-layer-form" onSubmit={(event) => {
            event.preventDefault();
            if (valid) onSave({ ...layer, name: name.trim() });
        }}>
            <input value={name} maxLength={MAX_NAME_LENGTH} autoFocus placeholder="z. B. Politik"
                   aria-label="Name der Ebene" onChange={(event) => setName(event.target.value)} />
            <button type="submit" disabled={!valid || busy}>Speichern</button>
            <button type="button" onClick={onCancel}>Abbrechen</button>
        </form>
    );
}

// A layer with only one symbol needs no sub-groups: its checkbox does the same.
const MIN_SYMBOLS_FOR_SUBGROUPS = 2;

/** Sub-groups of a layer (one per symbol, for example "Barbier"), sorted by name. */
function SymbolRows({ groups, hiddenSymbols, layerShown, onToggleSymbol }) {
    const named = groups
        .map((group) => ({ ...group, label: group.flag ? flagLabel(group.flag) : 'Stecknadel' }))
        .sort((a, b) => a.label.localeCompare(b.label, 'de', { sensitivity: 'base' }));
    return (
        <ul className="map-layer-list map-layer-list--symbols">
            {named.map((group) => {
                const icon = flagIcon(group.flag);
                return (
                    <li key={group.key} className="map-layer-list__row">
                        <label>
                            <input type="checkbox" checked={!hiddenSymbols.has(group.key)} disabled={!layerShown}
                                   onChange={() => onToggleSymbol(group.key)} />
                            {icon ? <img src={icon} alt="" className="map-layer-list__icon" /> : <span className="map-pin__dot" />}
                            <span>{group.label}</span>
                            <small>({group.count})</small>
                        </label>
                    </li>
                );
            })}
        </ul>
    );
}

/**
 * One layer: checkbox for all its markers and zones; with several symbols a ▶ folds out one checkbox per symbol.
 * A sub-group is disabled while its layer is hidden.
 */
function LayerRow({ name, count, shown, onToggle, actions, symbols, hiddenSymbols, onToggleSymbol }) {
    const [open, setOpen] = useState(false);
    const foldable = (symbols?.length ?? 0) >= MIN_SYMBOLS_FOR_SUBGROUPS;
    const hiddenCount = foldable ? symbols.filter((group) => hiddenSymbols.has(group.key)).length : 0;
    return (
        <li>
            <div className="map-layer-list__row">
                <label>
                    {foldable && (
                        <button type="button" className="map-layer-list__fold" aria-expanded={open}
                                title={open ? 'Untergruppen zuklappen' : 'Untergruppen aufklappen'}
                                onClick={(event) => { event.preventDefault(); setOpen(!open); }}>
                            {open ? '▼' : '▶'}
                        </button>
                    )}
                    <input type="checkbox" checked={shown} onChange={onToggle} />
                    <span>{name}</span>
                    <small>({count}{hiddenCount > 0 ? `, ${hiddenCount} Gruppe(n) aus` : ''})</small>
                </label>
                {actions}
            </div>
            {foldable && open && (
                <SymbolRows groups={symbols} hiddenSymbols={hiddenSymbols} layerShown={shown} onToggleSymbol={onToggleSymbol} />
            )}
        </li>
    );
}

/**
 * Layers of the map: a checkbox shows or hides all markers and zones of a layer. The layers are the same on every
 * map; the numbers count the markers and zones of this map. "+ Ebene", ✎ and ✕ create, rename and remove a layer.
 * symbolGroups ({ [layerKey]: [{ key, flag, count }] }), hiddenSymbolKeys and onToggleSymbol: sub-groups per symbol.
 */
export function MapLayerPanel({ layerApi, hiddenKeys, counts, onToggle, symbolGroups = {}, hiddenSymbolKeys = [], onToggleSymbol }) {
    // Layer in the name form: NEW_LAYER or an existing layer; null: form closed.
    const [editedLayer, setEditedLayer] = useState(null);
    const hidden = new Set(hiddenKeys);
    const hiddenSymbols = new Set(hiddenSymbolKeys);
    const symbolProps = (key) => ({ symbols: symbolGroups[key], hiddenSymbols, onToggleSymbol });

    const save = async (layer) => {
        if (await layerApi.save(layer)) setEditedLayer(null);
    };

    return (
        <section className="map-layers">
            <div className="map-layers__head">
                <h3>Ebenen</h3>
                <button type="button" onClick={() => setEditedLayer(NEW_LAYER)} title="Neue Ebene für Markierungen und Gebiete">+ Ebene</button>
            </div>
            {editedLayer && (
                <LayerNameForm key={editedLayer.id ?? 'new'} layer={editedLayer} busy={layerApi.status.busy}
                               onSave={save} onCancel={() => setEditedLayer(null)} />
            )}
            <ul className="map-layer-list">
                {layerApi.layers.map((layer) => (
                    <LayerRow key={layer.id} name={layer.name} count={counts[layerKey(layer)] ?? 0}
                              shown={!hidden.has(layerKey(layer))} onToggle={() => onToggle(layerKey(layer))}
                              {...symbolProps(layerKey(layer))}
                              actions={(
                                  <span className="map-layer-list__actions">
                                      <button type="button" onClick={() => setEditedLayer(layer)} title="Ebene umbenennen">✎</button>
                                      <button type="button" onClick={() => layerApi.remove(layer)} title="Ebene löschen">✕</button>
                                  </span>
                              )} />
                ))}
                <LayerRow name={NO_LAYER_NAME} count={counts[NO_LAYER_KEY] ?? 0} shown={!hidden.has(NO_LAYER_KEY)}
                          onToggle={() => onToggle(NO_LAYER_KEY)} {...symbolProps(NO_LAYER_KEY)} />
            </ul>
            {layerApi.status.message && <p className="map-panel__error">{layerApi.status.message}</p>}
        </section>
    );
}

/** Choice of the layer in the form of a marker or zone. An unknown layer (deleted) shows as "Ohne Ebene". */
export function LayerSelect({ value, layers, onChange }) {
    const known = layers.some((layer) => layer.id === value);
    return (
        <select value={known ? value : ''} aria-label="Ebene"
                onChange={(event) => onChange(event.target.value ? Number(event.target.value) : null)}>
            <option value="">{NO_LAYER_NAME}</option>
            {layers.map((layer) => <option key={layer.id} value={layer.id}>{layer.name}</option>)}
        </select>
    );
}
