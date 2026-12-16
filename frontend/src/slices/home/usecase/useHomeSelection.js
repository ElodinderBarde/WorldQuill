import { useCallback, useMemo, useState } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { useShops } from '@/slices/shop/usecase/useShops.js';
import {
    getShopCustomers,
    getShopEmployees,
    updateShopItemQuantity,
} from '@/slices/shop/framework/api/shopGateway.js';
import { getNpcById, updateNpcMet } from '@/slices/npc/framework/api/npcGateway.js';
import {
    toShopTypeOf, toShopsAtLocation, toShopTypesAtLocation, toShopsAtLocationOfType,
} from '../adapter/homeConverter.js';
import { usePersistedState } from '@/core/adapter/hooks/usePersistedState.js';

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
    // The stored value is the whole NPC object (NpcReadDTO), not only its id.
    const [npc, setNpc] = usePersistedState('selectedNpc');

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
    const shopsAtLocation = useMemo(() => (location ? toShopsAtLocation(shops, location.locationId) : []), [shops, location]);

    const loadSelectedStaff = useCallback(() => loadStaff(selectedShop?.id), [selectedShop?.id]);
    const { data: staff } = useResource(loadSelectedStaff, EMPTY_STAFF);

    // Shop, its NPC and its item belong to the old choice: without this, the page shows a shop of the old place
    // although its shop type is not offered at the new place.
    const clearShopChoice = () => {
        setShopId(null);
        setNpc(null);
        setSelectedShopItem(null);
    };

    /** Another place (or none) starts the chain anew; the same place again keeps the choice. */
    const selectLocation = (newLocation) => {
        const samePlace = newLocation != null && location != null && newLocation.locationId === location.locationId;
        setLocation(newLocation);
        if (samePlace) return;
        setShopType(null);
        clearShopChoice();
    };

    /** Another shop type (or none) clears the shop; the same type again keeps it. */
    const selectShopType = (newShopType) => {
        const sameType = newShopType != null && shopType != null && newShopType.id === shopType.id;
        setShopType(newShopType);
        if (!sameType) clearShopChoice();
    };

    const selectShop = (newShopId) => {
        setShopId(newShopId);
        setSelectedShopItem(null);
        if (!newShopId) setNpc(null);
    };

    /** Shop chosen on the map: shop type and shop in one step, as if chosen in the lists. */
    const selectShopById = (newShopId) => {
        const shop = shops.find((candidate) => candidate.id === newShopId);
        if (!shop) return;
        setShopType(toShopTypeOf(shop));
        selectShop(shop.id);
    };

    /** NPC chosen on the map: the summary shows it. */
    const selectNpcById = async (npcId) => {
        try {
            setNpc(await getNpcById(npcId));
        } catch (err) {
            console.error(err);
        }
    };

    /** The party has met the shown NPC (or not); the dashboard counts these NPCs. */
    const markNpcMet = async (met) => {
        const npcId = npc?.npcId;
        if (npcId == null) return;
        try {
            setNpc(await updateNpcMet(npcId, met));
        } catch (err) {
            console.error(err);
        }
    };

    const toggleViewMode = () => setViewMode((current) =>
        current === NPC_VIEW_MODE.EMPLOYEE ? NPC_VIEW_MODE.CUSTOMER : NPC_VIEW_MODE.EMPLOYEE
    );

    const decrementShopItem = async (shopItem) => {
        if (!shopItem || shopItem.quantity <= 0) return;

        const newQuantity = shopItem.quantity - 1;
        try {
            await updateShopItemQuantity(shopItem.shopItemId, newQuantity);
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
        shopsAtLocation,
        allShops: shops,
        selectShopById,
        selectNpcById,
        npc,
        selectNpc: setNpc,
        markNpcMet,
        viewMode,
        toggleViewMode,
        visibleNpcs: viewMode === NPC_VIEW_MODE.EMPLOYEE ? safeStaff.employees : safeStaff.customers,
        selectedShopItem,
        selectShopItem: setSelectedShopItem,
        shopItemsVersion,
        decrementShopItem,
    };
}
