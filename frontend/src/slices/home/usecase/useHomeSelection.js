import { useCallback, useMemo, useState } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { useShops } from '@/slices/shop/usecase/useShops.js';
import {
    getShopCustomers,
    getShopEmployees,
    updateShopItemQuantityHyphenPath,
} from '@/slices/shop/framework/api/shopGateway.js';
import { toShopTypesAtLocation, toShopsAtLocationOfType } from '../adapter/homeConverter.js';
import { usePersistedState } from './usePersistedState.js';

export const NPC_VIEW_MODE = { EMPLOYEE: 'EMPLOYEE', CUSTOMER: 'CUSTOMER' };

const EMPTY_STAFF = { employees: [], customers: [] };

async function loadStaff(shopId) {
    if (!shopId) return EMPTY_STAFF;
    const [employees, customers] = await Promise.all([getShopEmployees(shopId), getShopCustomers(shopId)]);
    return { employees, customers };
}

/**
 * Selection chain of the home page: location -> shop type -> shop -> NPC, plus the selected shop item.
 * The selection survives a reload (localStorage).
 */
export function useHomeSelection() {
    const [location, setLocation] = usePersistedState('selectedLocation');
    const [shopType, setShopType] = usePersistedState('selectedShopType');
    const [shopId, setShopId] = usePersistedState('selectedShopId');
    // Known inconsistency kept from the original page: the NPC is saved as "selectedNpc" but loaded from "selectedNpcId".
    const [npc, setNpc] = usePersistedState('selectedNpcId', 'selectedNpc');

    const [viewMode, setViewMode] = useState(NPC_VIEW_MODE.EMPLOYEE);
    const [selectedShopItem, setSelectedShopItem] = useState(null);
    const [shopItemsVersion, setShopItemsVersion] = useState(0);

    const { shops } = useShops();
    const shopTypes = useMemo(() => (location ? toShopTypesAtLocation(shops, location.locationId) : []), [shops, location]);
    const shopsOfType = useMemo(
        () => (location && shopType ? toShopsAtLocationOfType(shops, location.locationId, shopType.id) : []),
        [shops, location, shopType]
    );
    const selectedShop = shopId != null ? shops.find((shop) => shop.id === shopId) ?? null : null;

    const loadSelectedStaff = useCallback(() => loadStaff(selectedShop?.id), [selectedShop?.id]);
    const { data: staff } = useResource(loadSelectedStaff, EMPTY_STAFF);

    const selectLocation = (newLocation) => {
        setLocation(newLocation);
        if (!newLocation) {
            setShopType(null);
            setShopId(null);
            setNpc(null);
        }
    };

    const selectShopType = (newShopType) => {
        setShopType(newShopType);
        if (!newShopType) {
            setShopId(null);
            setNpc(null);
        }
    };

    const selectShop = (newShopId) => {
        setShopId(newShopId);
        setSelectedShopItem(null);
        if (!newShopId) setNpc(null);
    };

    const toggleViewMode = () => setViewMode((current) =>
        current === NPC_VIEW_MODE.EMPLOYEE ? NPC_VIEW_MODE.CUSTOMER : NPC_VIEW_MODE.EMPLOYEE
    );

    const decrementShopItem = async (shopItem) => {
        if (!shopItem || shopItem.quantity <= 0) return;

        const newQuantity = shopItem.quantity - 1;
        try {
            await updateShopItemQuantityHyphenPath(shopItem.shopItemId, newQuantity);
            setShopItemsVersion((current) => current + 1);
            setSelectedShopItem(newQuantity <= 0 ? null : { ...shopItem, quantity: newQuantity });
        } catch (err) {
            console.error(err);
        }
    };

    const safeStaff = staff ?? EMPTY_STAFF;

    return {
        location,
        selectLocation,
        shopTypes,
        shopType,
        selectShopType,
        shopsOfType,
        selectedShop,
        selectShop,
        npc,
        selectNpc: setNpc,
        viewMode,
        toggleViewMode,
        visibleNpcs: viewMode === NPC_VIEW_MODE.EMPLOYEE ? safeStaff.employees : safeStaff.customers,
        selectedShopItem,
        selectShopItem: setSelectedShopItem,
        shopItemsVersion,
        decrementShopItem,
    };
}
