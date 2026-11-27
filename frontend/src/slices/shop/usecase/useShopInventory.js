import { useState } from 'react';
import { updateShopItemQuantity } from '../framework/api/shopGateway.js';
import { shopItemQuantity } from '../adapter/shopConverter.js';
import { useShopItems } from './useShopItems.js';

/** Shop items on the shop detail page with selection and quantity change. */
export function useShopInventory(shopId) {
    const { shopItems, inStock, setShopItems, loading, reload } = useShopItems(shopId);
    const [selectedShopItemId, setSelectedShopItemId] = useState(null);

    const toggleSelection = (shopItemId) => {
        setSelectedShopItemId((current) => (current === shopItemId ? null : shopItemId));
    };

    const changeQuantity = (delta) => {
        const selectedItem = shopItems.find((item) => item.shopItemId === selectedShopItemId);
        if (!selectedItem) return;

        const newQuantity = Math.max(shopItemQuantity(selectedItem) + delta, 0);
        setShopItems(shopItems.map((item) => (item === selectedItem ? { ...item, quantity: newQuantity } : item)));
        updateShopItemQuantity(selectedItem.shopItemId, newQuantity)
            .catch((err) => console.error('Fehler beim Speichern der Menge:', err));
    };

    return {
        shopItems: inStock,
        loading,
        reload,
        selectedShopItemId,
        toggleSelection,
        increase: () => changeQuantity(1),
        decrease: () => changeQuantity(-1),
    };
}
