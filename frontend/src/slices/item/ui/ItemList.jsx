import EntityList from '@/core/ui/list/EntityList.jsx';
import { useCurrency } from '@/slices/world/usecase/useCurrency.js';

const itemColumns = (formatPrice) => [
    {
        key: 'name',
        label: 'Bezeichnung',
        render: (item) => <><strong>{item.name}</strong>{item.hidden && <span className="rq-hint"> (ausgeblendet)</span>}</>,
    },
    { key: 'itemType', label: 'Typ' },
    { key: 'rarity', label: 'Seltenheit' },
    { key: 'priceCopper', label: 'Wert', render: (item) => formatPrice(item.priceCopper) },
];

export default function ItemList({ items, onSelect, onDoubleClick }) {
    const currency = useCurrency();
    return (
        <EntityList
            rows={items}
            columns={itemColumns(currency.format)}
            getRowKey={(item, index) => item?.id ?? index}
            onSelect={onSelect}
            onDoubleClick={onDoubleClick}
            emptyText={null}
        />
    );
}
