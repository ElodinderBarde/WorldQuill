import { useState } from 'react';
import { createItem } from '../framework/api/itemGateway.js';
import { useCurrency } from '@/slices/world/usecase/useCurrency.js';

const INITIAL_ITEM = {
    name: '',
    itemType: '',
    rarity: '',
    sourceBook: '',
    page1: null,
    page2: null,
    page3: null,
    attunement: 'N',
    description: '',
};
const NO_PRICE = { copper: null };

/** New item. The price is a text in the currency of the active world ("2 GM 5 SM", "2,5"); empty = no price. */
export function useItemForm() {
    const [item, setItem] = useState(INITIAL_ITEM);
    const [priceText, setPriceText] = useState('');
    const currency = useCurrency();

    const handleChange = (event) => {
        const { name, value } = event.target;
        setItem((current) => ({ ...current, [name]: value }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        const price = priceText.trim() ? currency.parse(priceText) : NO_PRICE;
        if (price.error) {
            alert(price.error);
            return;
        }
        try {
            await createItem({ ...item, priceCopper: price.copper });
            alert('Item erfolgreich erstellt!');
            setItem((current) => ({ ...current, name: '', description: '' }));
        } catch (err) {
            console.error(err);
            alert('Fehler beim Erstellen.');
        }
    };

    return { item, priceText, setPriceText, priceExample: currency.example, handleChange, handleSubmit };
}
