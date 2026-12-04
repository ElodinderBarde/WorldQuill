import EntityList from '@/core/ui/list/EntityList.jsx';

const ITEM_COLUMNS = [
    {
        key: 'name',
        label: 'Bezeichunung',
        render: (item) => <><strong>{item.name}</strong>{item.hidden && <span className="rq-hint"> (ausgeblendet)</span>}</>,
    },
    { key: 'itemType', label: 'Typ' },
    { key: 'rarity', label: 'Seltenheit' },
    { key: 'price', label: 'Wert' },
];

export default function ItemList({ items, onSelect, onDoubleClick }) {
    return (
        <EntityList
            rows={items}
            columns={ITEM_COLUMNS}
            getRowKey={(item, index) => item?.id ?? index}
            onSelect={onSelect}
            onDoubleClick={onDoubleClick}
            emptyText={null}
        />
    );
}
