import { useState } from 'react';
import { useCurrency } from '@/slices/world/usecase/useCurrency.js';

const ERROR_STYLE = { color: 'var(--rq-danger-color)' };

/**
 * Own price of the current user in the item detail. pricing: { save, reset, busy, error } of useItemPriceEditor.
 * The parent gives key={item.id}, so that the input starts empty for every item.
 */
export default function ItemPriceEditor({ item, pricing }) {
    const currency = useCurrency();
    const [text, setText] = useState('');
    const [inputError, setInputError] = useState('');

    const submit = async (event) => {
        event.preventDefault();
        const parsed = currency.parse(text);
        setInputError(parsed.error ?? '');
        if (parsed.error) return;
        if (await pricing.save(item, parsed.copper)) setText('');
    };

    return (
        <form className="item-price-editor" onSubmit={submit}>
            <input value={text} onChange={(event) => setText(event.target.value)} placeholder={currency.example}
                   aria-label="Eigener Preis" maxLength={40} />
            <button type="submit" disabled={pricing.busy}>Preis setzen</button>
            {item.ownPrice && (
                <button type="button" disabled={pricing.busy} onClick={() => pricing.reset(item)}
                        title={`Katalogpreis: ${currency.format(item.catalogPriceCopper)}`}>
                    Katalogpreis
                </button>
            )}
            <span className="rq-hint">Gilt auch in Shops.</span>
            {(inputError || pricing.error) && <p style={ERROR_STYLE} role="alert">{inputError || pricing.error}</p>}
        </form>
    );
}
