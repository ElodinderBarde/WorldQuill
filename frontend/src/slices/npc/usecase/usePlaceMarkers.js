import { useEffect, useState } from 'react';
import { getMapMarkers } from '@/slices/world/framework/api/mapMarkerGateway.js';

const NO_MARKERS = [];

/** Markers on the map of one place; none without a place. */
export function usePlaceMarkers(locationId) {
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
