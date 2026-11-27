import SelectList from '@/core/ui/select-list/SelectList.jsx';
import { useShopItems } from '../usecase/useShopItems.js';

/** Items in stock of a shop as select list (home page). */
export default function ShopInventorySelect({ shopId, refreshKey, onSelectItem }) {
    const { inStock, loading } = useShopItems(shopId, refreshKey);

    if (!shopId) {
        return <p style={{ padding: '0.5rem', color: 'var(--rq-text-muted-color)' }}>Bitte zuerst einen Shop auswählen.</p>;
    }
    if (loading) return <p style={{ padding: '0.5rem' }}>Lade Items…</p>;
    if (inStock.length === 0) {
        return <p style={{ padding: '0.5rem', width: '100%' }}>Das Geschäft ist zur Zeit ausverkauft.</p>;
    }

    return (
        <SelectList
            items={inStock}
            onSelect={onSelectItem}
            getId={(shopItem) => shopItem.shopItemId}
            getLabel={(shopItem) => (
                <span>
                    {shopItem.item?.name ?? 'Unbekannt'}
                    <br />
                    <small>
                        {shopItem.item?.price ?? '?'}g ·
                        {shopItem.item?.rarity ?? '-'} ·
                        Menge: {shopItem.quantity}
                    </small>
                </span>
            )}
        />
    );
}
