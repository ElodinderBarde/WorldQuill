import { useCallback, useMemo } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { getShopItems } from '../framework/api/shopGateway.js';
import { shopItemQuantity } from '../adapter/shopConverter.js';

const EMPTY_LIST = [];

/**
 * Items of a shop. "In stock" are the items with a quantity above 0.
 * A new refreshKey loads the items again.
 */
export function useShopItems(shopId, refreshKey = 0) {
    const load = useCallback(
        () => (shopId ? getShopItems(shopId).then((items) => items ?? EMPTY_LIST) : EMPTY_LIST),
        // refreshKey is a reload trigger only.
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [shopId, refreshKey]
    );
    const { data, setData, loading, reload } = useResource(load, EMPTY_LIST);
    const shopItems = data ?? EMPTY_LIST;

    const inStock = useMemo(() => shopItems.filter((item) => shopItemQuantity(item) > 0), [shopItems]);

    return { shopItems, inStock, setShopItems: setData, loading, reload };
}
