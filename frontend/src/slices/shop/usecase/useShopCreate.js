import { useState } from 'react';
import { createShop } from '../framework/api/shopGateway.js';

const EMPTY_SHOP_FORM = { name: '', placeId: '', shopTypeId: '', notes: '' };

/** onCreated: called after a shop was saved (the list reloads). */
export function useShopCreate(onCreated) {
    const [form, setForm] = useState(EMPTY_SHOP_FORM);

    const setField = (name, value) => setForm((current) => ({ ...current, [name]: value }));

    const submit = async () => {
        if (!form.name || !form.placeId || !form.shopTypeId) {
            alert('Bitte Name, Ortschaft und Typ auswählen!');
            return;
        }

        try {
            await createShop({
                name: form.name,
                notes: form.notes,
                shopTypeId: parseInt(form.shopTypeId, 10),
                locationId: parseInt(form.placeId, 10),
            });
            alert('Shop erstellt!');
            setForm(EMPTY_SHOP_FORM);
            onCreated?.();
        } catch (err) {
            alert('Fehler beim Erstellen');
            console.error(err);
        }
    };

    return { form, setField, submit };
}
