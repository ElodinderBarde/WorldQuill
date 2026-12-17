import { useCallback, useMemo, useState } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { getMapMarkers } from '../framework/api/mapMarkerGateway.js';
import { useLocations } from '../usecase/useLocations.js';
import { useMarkerItems } from '../usecase/useMarkerItems.js';
import LocationOptions from './LocationOptions.jsx';
import './ItemPlacement.css';

const NO_MARKERS = [];
const MAX_NOTE_LENGTH = 200;
const byLabel = (left, right) => (left.label ?? '').localeCompare(right.label ?? '', 'de', { sensitivity: 'base' });

/**
 * Item board: where the item lies on the maps, and "Hinterlegen" at an existing marker (pin) of a place map, for
 * example a hidden object. The marker details of the map list the item; only the game master sees them.
 */
export default function ItemPlacementPanel({ itemId }) {
    const placements = useMarkerItems({ itemId });
    const { locations } = useLocations();
    const [placeId, setPlaceId] = useState('');
    const [markerId, setMarkerId] = useState('');
    const [quantity, setQuantity] = useState(1);
    const [note, setNote] = useState('');
    const loadMarkers = useCallback(() => (placeId ? getMapMarkers({ kind: 'place', id: Number(placeId) }) : Promise.resolve(NO_MARKERS)), [placeId]);
    const { data: markers } = useResource(loadMarkers, NO_MARKERS);
    const sortedMarkers = useMemo(() => [...(markers ?? NO_MARKERS)].sort(byLabel), [markers]);

    const submit = async (event) => {
        event.preventDefault();
        const saved = await placements.add({ markerId: Number(markerId), itemId, quantity: Number(quantity), note: note.trim() || null });
        if (saved) {
            setMarkerId('');
            setQuantity(1);
            setNote('');
        }
    };

    return (
        <section className="item-placement">
            <h4>Auf der Karte</h4>
            {placements.entries.length === 0
                ? <p className="item-placement__hint">An keiner Markierung hinterlegt.</p>
                : (
                    <ul>
                        {placements.entries.map((entry) => (
                            <li key={entry.id}>
                                <span>{entry.mapName}: {entry.markerLabel}{entry.quantity > 1 ? ` (${entry.quantity} ×)` : ''}{entry.note && <small> – {entry.note}</small>}</span>
                                <button type="button" disabled={placements.busy} onClick={() => placements.remove(entry.id)}
                                        title="Von der Markierung entfernen" aria-label={`Von ${entry.markerLabel} entfernen`}>✕</button>
                            </li>
                        ))}
                    </ul>
                )}
            <form className="item-placement__form" onSubmit={submit}>
                <select value={placeId} aria-label="Ortschaft" onChange={(event) => { setPlaceId(event.target.value); setMarkerId(''); }}>
                    <option value="">Ortschaft wählen …</option>
                    <LocationOptions locations={locations} />
                </select>
                <select value={markerId} aria-label="Markierung" disabled={!placeId} onChange={(event) => setMarkerId(event.target.value)}>
                    <option value="">{placeId && sortedMarkers.length === 0 ? 'Keine Markierungen' : 'Markierung wählen …'}</option>
                    {sortedMarkers.map((marker) => <option key={marker.id} value={marker.id}>{marker.label}</option>)}
                </select>
                <input type="number" min="1" max="999" value={quantity} aria-label="Anzahl" onChange={(event) => setQuantity(event.target.value)} />
                <input value={note} maxLength={MAX_NOTE_LENGTH} placeholder="z. B. unter der losen Diele" aria-label="Notiz"
                       onChange={(event) => setNote(event.target.value)} />
                <button type="submit" disabled={!markerId || placements.busy}>Hinterlegen</button>
            </form>
            {placements.message && <p className="item-placement__error">{placements.message}</p>}
        </section>
    );
}
