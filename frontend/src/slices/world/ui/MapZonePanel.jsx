import { useState } from 'react';
import { listEntryClass, markerColor } from '../adapter/mapMarkerView.js';
import { MIN_ZONE_POINTS, ZONE_OPACITY_PERCENT, fromPercent, toPercent } from '../adapter/mapZoneView.js';
import { layerNameOf } from '../adapter/mapLayerView.js';
import { useFoldedLayers } from '../usecase/useFoldedLayers.js';
import MapColorPicker from './MapColorPicker.jsx';
import { LayerSelect } from './MapLayerPanel.jsx';
import { EyeToggle, LayerHeader } from './MapListLayer.jsx';

const MAX_NAME_LENGTH = 60;

/** While drawing: every click on the map sets a corner. */
export function ZoneDrawing({ points, redraw, onUndo, onFinish, onCancel }) {
    return (
        <>
            <h3>{redraw ? 'Form neu zeichnen' : 'Neues Gebiet'}</h3>
            <p className="map-panel__hint">
                Auf die Karte klicken, um Eckpunkte zu setzen (mindestens {MIN_ZONE_POINTS}). Das Gebiet schliesst sich
                vom letzten zum ersten Punkt.
            </p>
            <p>Eckpunkte: {points.length}</p>
            <div className="map-marker-form__actions">
                <button type="button" onClick={onFinish} disabled={points.length < MIN_ZONE_POINTS}>Fertig</button>
                <button type="button" onClick={onUndo} disabled={points.length === 0}>Letzten Punkt entfernen</button>
                <button type="button" onClick={onCancel}>Abbrechen</button>
            </div>
        </>
    );
}

/** Name, layer, color and opacity of a zone; the map shows the change at once (onPreview). */
export function ZoneForm({ zone, layers = [], busy, onPreview, onSave, onCancel }) {
    const [name, setName] = useState(zone.name ?? '');
    const valid = name.trim().length > 0;
    return (
        <form className="map-marker-form map-zone-form" onSubmit={(event) => {
            event.preventDefault();
            // A layer deleted meanwhile counts as no layer.
            const layerId = layers.some((layer) => layer.id === zone.layerId) ? zone.layerId : null;
            if (valid) onSave({ name, layerId });
        }}>
            <h3>{zone.id ? 'Gebiet bearbeiten' : 'Neues Gebiet'}</h3>
            <label>Name
                <input value={name} maxLength={MAX_NAME_LENGTH} autoFocus placeholder="z. B. Hafenviertel"
                       onChange={(event) => setName(event.target.value)} />
            </label>
            <span className="map-marker-form__caption">Ebene</span>
            <LayerSelect value={zone.layerId} layers={layers} onChange={(layerId) => onPreview({ layerId })} />
            <span className="map-marker-form__caption">Farbe</span>
            <MapColorPicker value={zone.color} allowNone={false} label="Farbe des Gebiets"
                            onChange={(color) => onPreview({ color })} />
            <label>Deckkraft: {toPercent(zone.opacity)} %
                <input type="range" min={ZONE_OPACITY_PERCENT.min} max={ZONE_OPACITY_PERCENT.max} step={ZONE_OPACITY_PERCENT.step}
                       value={toPercent(zone.opacity)} onChange={(event) => onPreview({ opacity: fromPercent(Number(event.target.value)) })} />
            </label>
            <div className="map-marker-form__actions">
                <button type="submit" disabled={!valid || busy}>Speichern</button>
                <button type="button" onClick={onCancel}>Abbrechen</button>
            </div>
        </form>
    );
}

export function ZoneDetails({ zone, layers = [], onEdit, onRedraw, onRemove }) {
    return (
        <div className="map-marker-details">
            <div className="map-marker-details__head">
                <span className="map-zone-list__swatch" style={{ background: markerColor(zone.color) }} />
                <div>
                    <strong>{zone.name}</strong>
                    <small>Gebiet · {layerNameOf(zone, layers)} · Deckkraft {toPercent(zone.opacity)} % · {zone.points.length} Eckpunkte</small>
                </div>
            </div>
            <div className="map-marker-form__actions">
                <button type="button" onClick={onEdit}>Bearbeiten</button>
                <button type="button" onClick={onRedraw}>Form neu zeichnen</button>
                <button type="button" className="map-marker-details__remove" onClick={onRemove}>Löschen</button>
            </div>
        </div>
    );
}

/**
 * Zones of the map in the list of the large map, grouped by layer (zoneListTree; for example districts apart from
 * realms). Each layer and zone has an eye switch; a hidden zone stays in the list (greyed). shownCount: zones on the
 * map. highlightedZoneId: the zone highlighted on the map (a second click ends the highlight).
 */
export function MapZoneList({
    tree, shownCount, selectedZoneId, highlightedZoneId = null, onSelect, onToggleLayer, onToggleZone,
}) {
    const folds = useFoldedLayers();
    const total = tree.reduce((sum, layer) => sum + layer.count, 0);
    if (total === 0) return null;
    return (
        <>
            <h3>Gebiete ({shownCount}{shownCount !== total ? ` von ${total}` : ''})</h3>
            <div className="map-marker-groups map-zone-groups">
                {tree.map((layer) => (
                    <section key={layer.key} className="map-list-layer">
                        <LayerHeader layer={layer} open={folds.isOpen(layer.key)} onFold={() => folds.toggle(layer.key)}
                                     onToggle={() => onToggleLayer(layer.key)} />
                        {folds.isOpen(layer.key) && (
                            <ul className="map-marker-list">
                                {layer.entries.map(({ zone, hidden, shown }) => (
                                    <li key={zone.id} className={shown ? undefined : 'is-hidden'}>
                                        <EyeToggle hidden={hidden} what={`Gebiet „${zone.name}“`} onToggle={() => onToggleZone(zone.id)} />
                                        <button type="button" className={listEntryClass(zone.id === selectedZoneId, zone.id === highlightedZoneId)}
                                                aria-pressed={zone.id === highlightedZoneId}
                                                title={shown ? 'Auf der Karte hervorheben (nochmals: aufheben)'
                                                    : 'Ausgeblendet: nur hervorgehoben sichtbar (nochmals: aufheben)'}
                                                onClick={() => onSelect(zone)}>
                                            <span className="map-zone-list__swatch" style={{ background: markerColor(zone.color) }} />
                                            {zone.name}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                ))}
            </div>
        </>
    );
}
