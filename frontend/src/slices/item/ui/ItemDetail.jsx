import DetailPanel from '@/core/ui/detail/DetailPanel.jsx';

const ITEM_FIELDS = [
    { key: 'itemType', label: 'Typ' },
    { key: 'price', label: 'Preis', render: (item) => `${item.price}g` },
    { key: 'rarity', label: 'Seltenheit' },
];

export default function ItemDetail({ item }) {
    return (
        <DetailPanel
            data={item}
            title={item?.name}
            fields={ITEM_FIELDS}
            className="item-detail"
            emptyText="Wähle ein Item, um Details anzuzeigen."
        >
            <p>{item?.description ? item.description : <em>Keine Beschreibung vorhanden. </em>}</p>
        </DetailPanel>
    );
}
