import { useItemForm } from '../usecase/useItemForm.js';

function OptionList({ values, emptyLabel }) {
    return (
        <>
            <option value="">{emptyLabel}</option>
            {values.map((value) => <option key={value} value={value}>{value}</option>)}
        </>
    );
}

export default function ItemForm({ lookups }) {
    const { item, handleChange, handleSubmit } = useItemForm();

    return (
        <form onSubmit={handleSubmit} autoComplete="off" className="item-form">
            <label>Name:<input name="name" value={item.name} onChange={handleChange} /></label>
            <br />
            <label>Preis:<input type="number" name="price" value={item.price} onChange={handleChange} /></label>
            <br />
            <label>Seltenheit:<input type="text" name="rarity" value={item.rarity} onChange={handleChange} /></label>
            <br />
            <label>
                Typ:
                <select name="itemType" value={item.itemType} onChange={handleChange}>
                    <OptionList values={lookups.types} emptyLabel="Alle" />
                </select>
                <select name="rarity" value={item.rarity} onChange={handleChange}>
                    <OptionList values={lookups.rarities} emptyLabel="Alle" />
                </select>
            </label>
            <br />
            <label>
                Buch:
                <select name="sourceBook" value={item.sourceBook} onChange={handleChange}>
                    <OptionList values={lookups.resources} emptyLabel="-- Quelle wählen --" />
                </select>
            </label>
            <br />
            <label>Buchseite:<input type="number" name="page1" value={item.page1 || ''} onChange={handleChange} /></label>
            <br /><br />
            <fieldset>
                <legend>Einstimmung erforderlich:</legend>
                <label>
                    <input type="radio" name="attunement" value="Y" checked={item.attunement === 'Y'} onChange={handleChange} />
                    Ja
                </label>
                <label>
                    <input type="radio" name="attunement" value="N" checked={item.attunement === 'N'} onChange={handleChange} />
                    Nein
                </label>
            </fieldset>
            <br />
            <label className="beschreibungTB">
                Beschreibung:
                <br />
                <textarea className="beschreibungTB" name="description" value={item.description} onChange={handleChange} />
            </label>
            <br /><br />
            <button type="submit">Erstellen</button>
        </form>
    );
}
