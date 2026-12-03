import { useEffect, useState } from 'react';
import { toLocationDisplayName } from '@/slices/world/adapter/locationConverter.js';
import { getMapMarkers } from '@/slices/world/framework/api/mapMarkerGateway.js';
import { sortedByLabel } from '@/core/usecase/sorting.js';

const toId = (value) => (value === '' ? null : Number(value));
const NO_MARKERS = [];
const markerLabel = (marker) => marker.label || marker.npcName || marker.shopName || `Marker ${marker.id}`;

/** Markers on the map of one place; none without a place. */
function useMarkersOf(locationId) {
    const [markers, setMarkers] = useState(NO_MARKERS);
    useEffect(() => {
        if (locationId == null) return undefined;
        let active = true;
        getMapMarkers({ kind: 'place', id: locationId })
            .then((loaded) => { if (active) setMarkers(loaded ?? NO_MARKERS); })
            .catch(() => { if (active) setMarkers(NO_MARKERS); });
        return () => { active = false; };
    }, [locationId]);
    return locationId == null ? NO_MARKERS : markers;
}

/** Home of the NPC (where it lives) and optionally its marker on the map of the home. */
export default function NpcHomeForm({ editor, lists }) {
    const { npc, status } = editor;
    const [draft, setDraft] = useState(null);
    const markers = useMarkersOf(draft?.locationId ?? null);
    if (!npc) return null;

    if (!draft) {
        return (
            <div className="npc-home">
                <span><strong>Wohnort:</strong> {npc.homeLocationName ?? '—'}{npc.homeMarkerId != null && ` (Marker: ${npc.homeMarkerLabel || npc.homeMarkerId})`}</span>
                <button type="button" onClick={() => setDraft({ locationId: npc.homeLocationId ?? null, markerId: npc.homeMarkerId ?? null })}>
                    Wohnort ändern
                </button>
            </div>
        );
    }

    const save = async (event) => {
        event.preventDefault();
        if (await editor.saveHome(draft.locationId, draft.markerId)) setDraft(null);
    };

    return (
        <form className="npc-home npc-home--editing" onSubmit={save}>
            <label>Wohnort
                <select value={draft.locationId ?? ''} onChange={(event) => setDraft({ locationId: toId(event.target.value), markerId: null })}>
                    <option value="">— ohne Wohnort —</option>
                    {sortedByLabel(lists.locations ?? [], toLocationDisplayName).map((location) => (
                        <option key={location.locationId} value={location.locationId}>{toLocationDisplayName(location)}</option>
                    ))}
                </select>
            </label>
            <label>Marker auf der Karte
                <select value={draft.markerId ?? ''} disabled={draft.locationId == null || markers.length === 0}
                        onChange={(event) => setDraft((current) => ({ ...current, markerId: toId(event.target.value) }))}>
                    <option value="">{markers.length === 0 && draft.locationId != null ? '— die Karte hat keine Marker —' : '— ohne Marker —'}</option>
                    {sortedByLabel(markers, markerLabel).map((marker) => <option key={marker.id} value={marker.id}>{markerLabel(marker)}</option>)}
                </select>
            </label>
            <div className="npc-home__actions">
                <button type="submit" disabled={status.busy}>Speichern</button>
                <button type="button" onClick={() => setDraft(null)}>Abbrechen</button>
            </div>
        </form>
    );
}
