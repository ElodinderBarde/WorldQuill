import DetailPanel from '@/core/ui/detail/DetailPanel.jsx';
import HiddenToggle from '@/core/ui/catalog/HiddenToggle.jsx';

const ITEM_FIELDS = [
    { key: 'itemType', label: 'Typ' },
    { key: 'price', label: 'Preis', render: (item) => `${item.price}g` },
    { key: 'rarity', label: 'Seltenheit' },
];

export default function ItemDetail({ item, hiding }) {
    return (
        <DetailPanel
            data={item}
            title={item?.name}
            fields={ITEM_FIELDS}
            className="item-detail"
            emptyText="Wähle ein Item, um Details anzuzeigen."
        >
            {item && <HiddenToggle entry={item} hiding={hiding} />}
            <p>{item?.description ? item.description : <em>Keine Beschreibung vorhanden. </em>}</p>
        </DetailPanel>
    );
}
