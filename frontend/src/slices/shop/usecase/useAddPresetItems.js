import { useMemo, useState } from 'react';
import { useItems } from '@/slices/item/usecase/useItems.js';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { addShopItems } from '../framework/api/shopGateway.js';
import { getStockPresets } from '../framework/api/stockPresetGateway.js';
import { pickPresetItems, toAddShopItemsRequest } from './presetItemPicker.js';

const EMPTY_LIST = [];

/** Preset selection: adds random items that match the preset of a shop type (presets from the backend). */
export function useAddPresetItems(shopId, onDone) {
    const { items } = useItems();
    const { data: presetList } = useResource(getStockPresets, EMPTY_LIST);
    const presets = useMemo(() => Object.fromEntries((presetList ?? EMPTY_LIST).map((preset) => [preset.key, preset])), [presetList]);
    const [presetKey, setPresetKey] = useState('');

    const submit = async () => {
        if (!presetKey) {
            alert('Bitte wähle ein Preset aus.');
            return;
        }

        const request = toAddShopItemsRequest(shopId, pickPresetItems(items, presets[presetKey]));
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

    return { presets, presetKey, setPresetKey, submit };
}
