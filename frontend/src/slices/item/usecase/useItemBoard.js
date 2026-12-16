import { useMemo } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { useFilter } from '@/core/adapter/hooks/useFilter.js';
import { useSelection } from '@/core/adapter/hooks/useSelection.js';
import { useHiddenToggle } from '@/core/adapter/hooks/useHiddenToggle.js';
import { getItemCatalog, setItemHidden } from '../framework/api/itemGateway.js';
import { EMPTY_ITEM_FILTERS, filterItems } from './itemFilter.js';
import { useItemPriceEditor } from './useItemPriceEditor.js';
import { useItemCustomEditor } from './useItemCustomEditor.js';

const EMPTY_LIST = [];

// The board loads all items with the mark "hidden"; the pickers use useItems (without hidden items).
async function loadCatalog() {
    const items = await getItemCatalog();
    return Array.isArray(items) ? items : EMPTY_LIST;
}

export function useItemBoard() {
    const { data: items, setData } = useResource(loadCatalog, EMPTY_LIST);
    const { filters, setFilter, filtered } = useFilter(items, filterItems, EMPTY_ITEM_FILTERS);
    const { selected, select, clear } = useSelection();
    const hiding = useHiddenToggle(setData, setItemHidden);
    const pricing = useItemPriceEditor(setData);
    const customizing = useItemCustomEditor(setData);

    // A selection that the filter hides is not shown. The entry comes from the list, so it has the current mark.
    const visibleSelection = useMemo(
        () => (selected ? filtered.find((item) => item?.id === selected.id) ?? null : null),
        [selected, filtered]
    );

    return { filters, setFilter, items: filtered, selected: visibleSelection, select, clear, hiding, pricing, customizing };
}
