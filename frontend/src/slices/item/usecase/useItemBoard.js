import { useFilter } from '@/core/adapter/hooks/useFilter.js';
import { useSelection } from '@/core/adapter/hooks/useSelection.js';
import { useItems } from './useItems.js';
import { EMPTY_ITEM_FILTERS, filterItems } from './itemFilter.js';

export function useItemBoard() {
    const { items } = useItems();
    const { filters, setFilter, filtered } = useFilter(items, filterItems, EMPTY_ITEM_FILTERS);
    const { selected, select, clear } = useSelection();

    return { filters, setFilter, items: filtered, selected, select, clear };
}
