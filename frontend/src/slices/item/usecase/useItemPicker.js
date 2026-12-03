import { useState } from 'react';
import { useFilter } from '@/core/adapter/hooks/useFilter.js';
import { useItems } from './useItems.js';
import { EMPTY_ITEM_FILTERS, filterItems } from './itemFilter.js';
import { chosenItems, toggledSelection } from './itemPicker.js';

/** Filtered item catalog with a selection and a quantity per selected item. */
export function useItemPicker() {
    const { items } = useItems();
    const { filters, setFilter, filtered } = useFilter(items, filterItems, EMPTY_ITEM_FILTERS);
    const [quantities, setQuantities] = useState({});

    return {
        items: filtered,
        filters,
        setFilter,
        quantities,
        toggleItem: (itemId) => setQuantities((current) => toggledSelection(current, itemId)),
        setQuantity: (itemId, quantity) => setQuantities((current) => ({ ...current, [itemId]: quantity })),
        chosen: chosenItems(quantities),
    };
}
