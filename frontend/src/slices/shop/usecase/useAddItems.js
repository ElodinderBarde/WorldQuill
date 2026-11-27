import { useState } from 'react';
import { useFilter } from '@/core/adapter/hooks/useFilter.js';
import { useItems } from '@/slices/item/usecase/useItems.js';
import { EMPTY_ITEM_FILTERS, filterItems } from '@/slices/item/usecase/itemFilter.js';
import { addShopItems } from '../framework/api/shopGateway.js';
import { SHOP_ITEM_PRESETS } from './itemPresets.js';
import { pickPresetItems, toAddShopItemsRequest } from './presetItemPicker.js';

const DEFAULT_QUANTITY = 1;

/** Manual item selection: filter the item list, select items, set quantities, add them to the shop. */
export function useAddItems(shopId, onDone) {
    const { items } = useItems();
    const { filters, setFilter, filtered } = useFilter(items, filterItems, EMPTY_ITEM_FILTERS);
    const [quantities, setQuantities] = useState({});

    const toggleItem = (itemId) => {
        setQuantities((current) => {
            const updated = { ...current };
            if (updated[itemId]) delete updated[itemId];
            else updated[itemId] = DEFAULT_QUANTITY;
            return updated;
        });
    };

    const setQuantity = (itemId, quantity) => setQuantities((current) => ({ ...current, [itemId]: quantity }));

    const submit = async () => {
        const request = toAddShopItemsRequest(shopId, quantities);
        if (request.length === 0) {
            alert('Bitte wähle mindestens ein Item mit Menge aus.');
            return;
        }

        try {
            await addShopItems(request);
            onDone();
        } catch (err) {
            console.error('Fehler beim Hinzufügen:', err);
            alert('Fehler beim Hinzufügen.');
        }
    };

    return { items: filtered, filters, setFilter, quantities, toggleItem, setQuantity, submit };
}

/** Preset selection: adds random items that match the preset of a shop type. */
export function useAddPresetItems(shopId, onDone) {
    const { items } = useItems();
    const [presetKey, setPresetKey] = useState('');

    const submit = async () => {
        if (!presetKey) {
            alert('Bitte wähle ein Preset aus.');
            return;
        }

        const request = toAddShopItemsRequest(shopId, pickPresetItems(items, SHOP_ITEM_PRESETS[presetKey]));
        if (request.length === 0) {
            alert('Keine passenden Items gefunden.');
            return;
        }

        try {
            await addShopItems(request);
            onDone();
        } catch (err) {
            console.error('Fehler beim Hinzufügen von Preset-Items:', err);
            alert('Fehler beim Hinzufügen.');
        }
    };

    return { presets: SHOP_ITEM_PRESETS, presetKey, setPresetKey, submit };
}
