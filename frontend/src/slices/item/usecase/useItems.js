import { useResource } from '@/core/adapter/hooks/useResource.js';
import { getItems } from '../framework/api/itemGateway.js';

const EMPTY_LIST = [];

async function loadItems() {
    const items = await getItems();
    if (Array.isArray(items)) return items;

    console.error('Ungültige Datenstruktur:', items);
    return EMPTY_LIST;
}

export function useItems() {
    const { data, loading, error, reload } = useResource(loadItems, EMPTY_LIST);
    return { items: data ?? EMPTY_LIST, loading, error, reload };
}
