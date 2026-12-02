import { useShopCreate } from '../../usecase/useShopCreate.js';
import { sortedByLabel } from '@/core/usecase/sorting.js';

/** Compact form: fits a panel of two grid rows; the notes take the remaining height. */
export default function ShopCreateForm({ cities, shopTypes }) {
    const { form, setField, submit } = useShopCreate();

    return (
        <div className="shop-create">
            <h3 className="shop-create__title">Shop erstellen</h3>

            <div className="shop-create__fields">
                <label className="shop-create__field">
                    Shopname
                    <input className="form-input" type="text" value={form.name} onChange={(event) => setField('name', event.target.value)} />
                </label>

                <label className="shop-create__field">
                    Stadt
                    <select className="form-select" value={form.cityId} onChange={(event) => setField('cityId', event.target.value)}>
                        <option value="">Stadt wählen</option>
                        {sortedByLabel(cities, (city) => city.cityName).map((city) => <option key={city.id} value={city.id}>{city.cityName}</option>)}
                    </select>
                </label>

                <label className="shop-create__field">
                    Typ
                    <select className="form-select" value={form.shopTypeId} onChange={(event) => setField('shopTypeId', event.target.value)}>
                        <option value="">Typ wählen</option>
                        {sortedByLabel(shopTypes, (type) => type.name).map((type) => <option key={type.id} value={type.id}>{type.name}</option>)}
                    </select>
                </label>

                <button type="button" className="form-button shop-create__submit" onClick={submit}>Erstellen</button>
            </div>

            <textarea
                className="form-input shop-create__notes"
                aria-label="Notizen"
                placeholder="Notizen"
                value={form.notes}
                onChange={(event) => setField('notes', event.target.value)}
            />
        </div>
    );
}
