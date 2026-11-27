import { useShopCreate } from '../../usecase/useShopCreate.js';

export default function ShopCreateForm({ cities, shopTypes }) {
    const { form, setField, submit } = useShopCreate();

    return (
        <>
            <h3>Shop erstellen</h3>

            <div className="form-row">
                <div className="form-group">
                    <label>Shopname:</label>
                    <input className="form-input" type="text" value={form.name} onChange={(event) => setField('name', event.target.value)} />
                </div>

                <div className="form-group">
                    <label>Stadt:</label>
                    <select className="form-select" value={form.cityId} onChange={(event) => setField('cityId', event.target.value)}>
                        <option value="">Stadt wählen</option>
                        {cities.map((city) => <option key={city.id} value={city.id}>{city.city_name}</option>)}
                    </select>
                </div>

                <div className="form-group">
                    <label>Typ:</label>
                    <select className="form-select" value={form.shopTypeId} onChange={(event) => setField('shopTypeId', event.target.value)}>
                        <option value="">Typ wählen</option>
                        {shopTypes.map((type) => <option key={type.id} value={type.id}>{type.name}</option>)}
                    </select>
                </div>
            </div>

            <div className="form-row">
                <div className="form-group flex-grow">
                    <label>Notizen:</label>
                    <textarea className="form-input2" value={form.notes} onChange={(event) => setField('notes', event.target.value)} />
                </div>
                <div className="form-group bottom-align">
                    <button type="button" className="form-button" onClick={submit}>Erstellen</button>
                </div>
            </div>
        </>
    );
}
