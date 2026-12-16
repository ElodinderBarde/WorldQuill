import { useMemo } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { getHouseholds } from '../framework/api/householdGateway.js';
import { toHouseholdEntry } from './householdEntries.js';

const EMPTY_LIST = [];

/** Inhabited dwellings as entries of the shops page. */
export function useHouseholds() {
    const { data } = useResource(getHouseholds, EMPTY_LIST);
    return useMemo(() => (data ?? EMPTY_LIST).map(toHouseholdEntry), [data]);
}
