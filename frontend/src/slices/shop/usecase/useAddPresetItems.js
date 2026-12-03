import { useState } from 'react';
import { useItems } from '@/slices/item/usecase/useItems.js';
import { addShopItems } from '../framework/api/shopGateway.js';
import { SHOP_ITEM_PRESETS } from './itemPresets.js';
import { pickPresetItems, toAddShopItemsRequest } from './presetItemPicker.js';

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
