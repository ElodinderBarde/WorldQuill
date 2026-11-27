import { useMemo } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { getLocations } from '../framework/api/locationGateway.js';
import { splitLocations } from '../adapter/locationConverter.js';

const EMPTY_LIST = [];

/** All locations of /api/locations, also split into cities and villages. */
export function useLocations() {
    const { data: locations } = useResource(getLocations, EMPTY_LIST);
    const { cities, villages } = useMemo(() => splitLocations(locations), [locations]);
    return { locations: locations ?? EMPTY_LIST, cities, villages };
}
