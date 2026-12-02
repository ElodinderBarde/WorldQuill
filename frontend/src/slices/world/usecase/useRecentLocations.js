import { useCallback, useMemo } from 'react';
import { usePersistedState } from '@/core/adapter/hooks/usePersistedState.js';
import { rememberLocationId, toRecentLocations } from './recentLocations.js';
import { useLocations } from './useLocations.js';

// Only ids in the browser storage: names and maps come fresh from /api/locations.
const STORAGE_KEY = 'recentLocationIds';

/** The last chosen locations of this browser, for the quick choice on the home page. */
export function useRecentLocations() {
    const { locations } = useLocations();
    const [recentIds, setRecentIds] = usePersistedState(STORAGE_KEY);
    const recent = useMemo(() => toRecentLocations(recentIds, locations), [recentIds, locations]);

    const remember = useCallback((location) => {
        if (location) setRecentIds((ids) => rememberLocationId(ids, location.locationId));
    }, [setRecentIds]);

    return { recent, remember };
}
