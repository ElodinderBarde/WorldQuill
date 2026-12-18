import { useMemo } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { getShopCounts } from '../framework/api/shopGateway.js';
import { toShopCountsById } from '../adapter/shopConverter.js';

/** Staff, customers and stock of every shop (one request for the whole table): Map shop id -> counts. */
export function useShopCounts() {
    const { data, reload } = useResource(getShopCounts, null);
    const countsById = useMemo(() => toShopCountsById(data), [data]);
    return { countsById, reload };
}
