import { useItemForm } from '../usecase/useItemForm.js';
import './ItemForm.css';
import { sortedByLabel } from '@/core/usecase/sorting.js';

function OptionList({ values, emptyLabel }) {
    return (
        <>
            <option value="">{emptyLabel}</option>
            {sortedByLabel(values).map((value) => <option key={value} value={value}>{value}</option>)}
        </>
    );
}

function FormRow({ label, htmlFor, grow = false, children }) {
    return (
        <div className={`item-form__row${grow ? ' item-form__row--grow' : ''}`}>
            <label htmlFor={htmlFor}>{label}</label>
            {children}
        </div>
    );
}

/** New item: one field per row, labels in one column. Rarity: choose a known one or type a new one. */
export default function ItemForm({ lookups }) {
    const { item, priceText, setPriceText, priceExample, handleChange, handleSubmit } = useItemForm();

    return (
        <form onSubmit={handleSubmit} autoComplete="off" className="item-form">
            <FormRow label="Name" htmlFor="item-name">
                <input id="item-name" name="name" value={item.name} onChange={handleChange} />
            </FormRow>
            <FormRow label="Preis" htmlFor="item-price">
                <input id="item-price" value={priceText} onChange={(event) => setPriceText(event.target.value)}
                    placeholder={priceExample} maxLength={40} />
            </FormRow>
            <FormRow label="Typ" htmlFor="item-type">
                <select id="item-type" name="itemType" value={item.itemType} onChange={handleChange}>
                    <OptionList values={lookups.types} emptyLabel="-- Typ wählen --" />
                </select>
            </FormRow>
            <FormRow label="Seltenheit" htmlFor="item-rarity">
                <input id="item-rarity" name="rarity" list="item-rarities" value={item.rarity} onChange={handleChange}
                    placeholder="wählen oder eingeben" />
                <datalist id="item-rarities">
                    {lookups.rarities.map((rarity) => <option key={rarity} value={rarity} />)}
                </datalist>
            </FormRow>
            <FormRow label="Buch" htmlFor="item-book">
                <select id="item-book" name="sourceBook" value={item.sourceBook} onChange={handleChange}>
                    <OptionList values={lookups.resources} emptyLabel="-- Quelle wählen --" />
                </select>
            </FormRow>
            <FormRow label="Buchseite" htmlFor="item-page">
                <input id="item-page" type="number" name="page1" value={item.page1 || ''} onChange={handleChange} />
            </FormRow>
            <FormRow label="Einstimmung">
                <span className="item-form__choices">
                    <label>
                        <input type="radio" name="attunement" value="Y" checked={item.attunement === 'Y'} onChange={handleChange} />
                        Ja
                    </label>
                    <label>
                        <input type="radio" name="attunement" value="N" checked={item.attunement === 'N'} onChange={handleChange} />
                        Nein
                    </label>
                </span>
            </FormRow>
            <FormRow label="Beschreibung" htmlFor="item-description" grow>
                <textarea id="item-description" name="description" value={item.description} onChange={handleChange} rows={4} />
            </FormRow>
            <div className="item-form__actions">
                <button type="submit">Erstellen</button>
            </div>
        </form>
    );
}
