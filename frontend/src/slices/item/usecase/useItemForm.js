import { useState } from 'react';
import { createItem } from '../framework/api/itemGateway.js';

const INITIAL_ITEM = {
    name: '',
    price: 0,
    itemType: '',
    rarity: '',
    sourceBook: '',
    page1: null,
    page2: null,
    page3: null,
    attunement: 'N',
    description: '',
};

export function useItemForm() {
    const [item, setItem] = useState(INITIAL_ITEM);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setItem((current) => ({ ...current, [name]: value }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        try {
            await createItem(item);
            alert('Item erfolgreich erstellt!');
            setItem((current) => ({ ...current, name: '', description: '' }));
        } catch (err) {
            console.error(err);
            alert('Fehler beim Erstellen.');
        }
    };

    return { item, handleChange, handleSubmit };
}
