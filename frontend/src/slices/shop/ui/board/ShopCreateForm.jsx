import { useShopCreate } from '../../usecase/useShopCreate.js';
import { sortedByLabel } from '@/core/usecase/sorting.js';
import { groupPlaces } from '@/slices/maps/adapter/placeGroups.js';

/** Compact form: fits a panel of two grid rows; the notes take the remaining height. */
export default function ShopCreateForm({ places, worldNames, shopTypes, onCreated }) {
    const { form, setField, submit } = useShopCreate(onCreated);

    return (
        <div className="shop-create">
            <h3 className="shop-create__title">Shop erstellen</h3>

            <div className="shop-create__fields">
                <label className="shop-create__field">
                    Shopname
                    <input className="form-input" type="text" value={form.name} onChange={(event) => setField('name', event.target.value)} />
                </label>

                <label className="shop-create__field">
                    Ortschaft
                    <select className="form-select" value={form.placeId} onChange={(event) => setField('placeId', event.target.value)}>
                        <option value="">Ortschaft wählen</option>
                        {groupPlaces(places, worldNames).map((group) => (
                            <optgroup key={group.label} label={group.label}>
                                {group.places.map((place) => <option key={place.id} value={place.id}>{place.name}</option>)}
                            </optgroup>
                        ))}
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
