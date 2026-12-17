import { useMarkerItems } from '../usecase/useMarkerItems.js';

/** Items at the marker (only the game master sees the map details). ✕ removes the item from the marker. */
export default function MarkerItemList({ markerId }) {
    const markerItems = useMarkerItems({ markerId });
    if (markerItems.entries.length === 0) return null;
    return (
        <section className="map-marker-items">
            <strong>Gegenstände hier</strong>
            <ul>
                {markerItems.entries.map((entry) => (
                    <li key={entry.id}>
                        <span>{entry.quantity > 1 ? `${entry.quantity} × ` : ''}{entry.itemName}{entry.note && <small> – {entry.note}</small>}</span>
                        <button type="button" disabled={markerItems.busy} onClick={() => markerItems.remove(entry.id)}
                                title="Vom Ort entfernen" aria-label={`${entry.itemName} entfernen`}>✕</button>
                    </li>
                ))}
            </ul>
            {markerItems.message && <p className="map-panel__error">{markerItems.message}</p>}
        </section>
    );
}
