import { useState } from 'react';
import { NO_LAYER_KEY, NO_LAYER_NAME, layerKey } from '../adapter/mapLayerView.js';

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

function LayerRow({ name, count, shown, onToggle, actions }) {
    return (
        <li className="map-layer-list__row">
            <label>
                <input type="checkbox" checked={shown} onChange={onToggle} />
                <span>{name}</span>
                <small>({count})</small>
            </label>
            {actions}
        </li>
    );
}

/**
 * Layers of the map: a checkbox shows or hides all markers and zones of a layer. The layers are the same on every
 * map; the numbers count the markers and zones of this map. "+ Ebene", ✎ and ✕ create, rename and remove a layer.
 */
export function MapLayerPanel({ layerApi, hiddenKeys, counts, onToggle }) {
    // Layer in the name form: NEW_LAYER or an existing layer; null: form closed.
    const [editedLayer, setEditedLayer] = useState(null);
    const hidden = new Set(hiddenKeys);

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
                              actions={(
                                  <span className="map-layer-list__actions">
                                      <button type="button" onClick={() => setEditedLayer(layer)} title="Ebene umbenennen">✎</button>
                                      <button type="button" onClick={() => layerApi.remove(layer)} title="Ebene löschen">✕</button>
                                  </span>
                              )} />
                ))}
                <LayerRow name={NO_LAYER_NAME} count={counts[NO_LAYER_KEY] ?? 0} shown={!hidden.has(NO_LAYER_KEY)}
                          onToggle={() => onToggle(NO_LAYER_KEY)} />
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
