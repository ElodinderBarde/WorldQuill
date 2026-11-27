import { useCallback, useState } from 'react';
import { usePagedResource } from '@/core/adapter/hooks/usePagedResource.js';
import { useDebouncedValue } from '@/core/adapter/hooks/useDebouncedValue.js';
import { useSelection } from '@/core/adapter/hooks/useSelection.js';
import { getNpcPage } from '../framework/api/npcGateway.js';
import { EMPTY_NPC_FILTERS, parseNpcFilterValue } from './npcFilterRules.js';

/** NPC list with filters. The backend filters; the list loads further pages while scrolling. */
export function useNpcBoard() {
    const [filters, setFilters] = useState(EMPTY_NPC_FILTERS);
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
