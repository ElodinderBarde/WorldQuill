import { useResource } from '@/core/adapter/hooks/useResource.js';
import { getShops } from '../framework/api/shopGateway.js';
import { toShopViewModels } from '../adapter/shopConverter.js';

const EMPTY_LIST = [];

const loadShops = () => getShops().then(toShopViewModels);

/** All shops as view models (see toShopViewModel). */
export function useShops() {
    const { data, reload } = useResource(loadShops, EMPTY_LIST);
    return { shops: data ?? EMPTY_LIST, reload };
}
