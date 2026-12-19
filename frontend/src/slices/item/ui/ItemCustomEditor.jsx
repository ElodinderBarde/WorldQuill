import { useState } from 'react';

const ERROR_STYLE = { color: 'var(--rq-danger-color)' };
const NOTE_ROWS = 3;
const MAX_NAME_LENGTH = 255;
const MAX_NOTE_LENGTH = 4000;

/**
 * Own name, own rarity and private note of the current user in the item detail. customizing: useItemCustomEditor;
 * rarities: values of the rarity filter. The parent gives key={item.id}, so that the inputs start with the item.
 */
export default function ItemCustomEditor({ item, customizing, rarities }) {
    const [name, setName] = useState(item.name ?? '');
    const [rarity, setRarity] = useState(item.rarity ?? '');
    const [note, setNote] = useState(item.note ?? '');
    const customized = item.ownName || item.ownRarity;
    const rarityOptions = rarities.includes(item.catalogRarity) || !item.catalogRarity ? rarities : [item.catalogRarity, ...rarities];

    const submit = (event) => {
        event.preventDefault();
        customizing.save(item, name, rarity);
    };
    const reset = async () => {
        if (await customizing.reset(item)) {
            setName(item.catalogName ?? '');
            setRarity(item.catalogRarity ?? '');
        }
    };

    return (
        <div className="item-custom-editor">
            <fieldset className="item-detail__group">
                <legend>Name und Seltenheit</legend>
                <form onSubmit={submit}>
                    <input value={name} onChange={(event) => setName(event.target.value)} aria-label="Eigener Name" maxLength={MAX_NAME_LENGTH} />
                    <select value={rarity} onChange={(event) => setRarity(event.target.value)} aria-label="Eigene Seltenheit">
                        {rarityOptions.map((value) => <option key={value} value={value}>{value}</option>)}
                    </select>
                    <button type="submit" disabled={customizing.busy}>Übernehmen</button>
                    {customized && (
                        <button type="button" disabled={customizing.busy} onClick={reset}
                                title={`Katalog: ${item.catalogName} (${item.catalogRarity ?? '–'})`}>
                            Original
                        </button>
                    )}
                </form>
            </fieldset>
            <fieldset className="item-detail__group">
                <legend>Notiz</legend>
                <form onSubmit={(event) => { event.preventDefault(); customizing.saveNote(item, note); }}>
                    <textarea value={note} onChange={(event) => setNote(event.target.value)} rows={NOTE_ROWS} maxLength={MAX_NOTE_LENGTH}
                              aria-label="Eigene Notiz" placeholder="Notiz (nur für dich sichtbar)" />
                    <button type="submit" disabled={customizing.busy}>Notiz speichern</button>
                </form>
            </fieldset>
            {customizing.error && <p style={ERROR_STYLE} role="alert">{customizing.error}</p>}
        </div>
    );
}
