import { useCallback, useState } from 'react';
import { usePagedResource } from '@/core/adapter/hooks/usePagedResource.js';
import { useDebouncedValue } from '@/core/adapter/hooks/useDebouncedValue.js';
import { useSelection } from '@/core/adapter/hooks/useSelection.js';
import { useFiltersKeptOnBack, useKeepFilters } from '@/core/adapter/hooks/useFiltersKeptOnBack.js';
import { getNpcPage } from '../framework/api/npcGateway.js';
import { EMPTY_NPC_FILTERS, parseNpcFilterValue } from './npcFilterRules.js';

const FILTER_STORAGE_KEY = 'rq.npcs.filters';

/** NPC list with filters (they come back after the back button). The backend filters; the list loads further pages while scrolling. */
export function useNpcBoard() {
    const [filters, setFilters] = useState(useFiltersKeptOnBack(FILTER_STORAGE_KEY, EMPTY_NPC_FILTERS));
    useKeepFilters(FILTER_STORAGE_KEY, filters);
    // Typing in the search field must not send one request per key.
    const query = useDebouncedValue(filters);
    const { selected, select } = useSelection();

    const loadPage = useCallback((page) => getNpcPage(query, page), [query]);
    const { items: npcs, totalItems, hasNext, loading, loadMore } = usePagedResource(loadPage);

    const changeFilter = useCallback((name, rawValue) => {
        setFilters((current) => ({ ...current, [name]: parseNpcFilterValue(name, rawValue) }));
    }, []);

    return { npcs, totalItems, hasNext, loading, loadMore, filters, changeFilter, selected, select };
}
