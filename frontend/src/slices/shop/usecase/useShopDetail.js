import { useCallback } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { getShopById, getShopCustomers, getShopEmployees } from '../framework/api/shopGateway.js';

const EMPTY_LIST = [];

export function useShopDetail(shopId) {
    const load = useCallback(() => (shopId ? getShopById(shopId) : null), [shopId]);
    const { data: shop } = useResource(load, null);
    return { shop };
}

export const SHOP_NPC_KIND = { EMPLOYEES: 'employees', CUSTOMERS: 'customers' };

const NPC_LOADERS = {
    [SHOP_NPC_KIND.EMPLOYEES]: getShopEmployees,
    [SHOP_NPC_KIND.CUSTOMERS]: getShopCustomers,
};

/** Employees or customers of a shop. */
export function useShopNpcs(shopId, kind) {
    const load = useCallback(
        () => (shopId ? NPC_LOADERS[kind](shopId) : EMPTY_LIST),
        [shopId, kind]
    );
    const { data } = useResource(load, EMPTY_LIST);
    return data ?? EMPTY_LIST;
}
