import { useCallback, useState } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { useSelection } from '@/core/adapter/hooks/useSelection.js';
import { filterNpcs } from '../framework/api/npcGateway.js';
import { EMPTY_NPC_FILTERS, parseNpcFilterValue } from './npcFilterRules.js';

// The first request has no filter parameters at all; the backend treats missing and empty parameters differently.
const INITIAL_QUERY = {};
const EMPTY_LIST = [];

export function useNpcBoard() {
    const [filters, setFilters] = useState(EMPTY_NPC_FILTERS);
    const [query, setQuery] = useState(INITIAL_QUERY);
    const { selected, select } = useSelection();

    const load = useCallback(() => filterNpcs(query), [query]);
    const { data: npcs } = useResource(load, EMPTY_LIST);

    const changeFilter = useCallback((name, rawValue) => {
        const updated = { ...filters, [name]: parseNpcFilterValue(name, rawValue) };
        setFilters(updated);
        setQuery(updated);
    }, [filters]);

    return { npcs, filters, changeFilter, selected, select };
}
