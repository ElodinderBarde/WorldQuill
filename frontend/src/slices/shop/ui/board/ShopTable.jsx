import EntityList from '@/core/ui/list/EntityList.jsx';
import { allShopsChecked, deletableShopIds } from '../../usecase/shopTable.js';

const CHECK_COLUMN_WIDTH = '2.5rem';
const NO_VALUE = '-';

const countCell = (key) => (entry) => entry.counts?.[key] ?? NO_VALUE;

/** Sum of the quantities in stock; the title tells the number of different items. */
function ItemCount({ counts }) {
    if (!counts) return NO_VALUE;
    return <span title={`${counts.itemEntries} verschiedene Items an Lager`}>{counts.itemQuantity}</span>;
}

/** Bulk actions above the table: checked shops, all shops of the current filter. */
function ShopBulkBar({ removal, entries }) {
    const shopCount = deletableShopIds(entries).length;
    return (
        <div className="shop-bulk-bar">
            <span>{removal.checked.size} ausgewählt</span>
            <button type="button" onClick={removal.deleteChecked} disabled={removal.busy || removal.checked.size === 0}>Ausgewählte löschen</button>
            <button type="button" onClick={() => removal.deleteFiltered(entries)} disabled={removal.busy || shopCount === 0}>Alle gefilterten löschen</button>
        </div>
    );
}

/**
 * Shops and dwellings as a table with check boxes for the bulk delete. Dwellings have no counts and no check box.
 * placeName: (entry) => name of its place or null.
 */
export default function ShopTable({ entries, placeName, selectedId, onSelect, onDoubleClick, removal }) {
    const checkColumn = {
        key: 'check',
        label: <input type="checkbox" aria-label="Alle Shops auswählen" onChange={() => removal.toggleAll(entries)}
            checked={allShopsChecked(removal.checked, entries)} />,
        width: CHECK_COLUMN_WIDTH,
        render: (entry) => (entry.household ? null : (
            <input type="checkbox" aria-label="Shop auswählen" checked={removal.checked.has(entry.id)}
                onClick={(event) => event.stopPropagation()} onChange={() => removal.toggle(entry.id)} />
        )),
    };
    const columns = [
        checkColumn,
        { key: 'name', label: 'Name', render: (entry) => <strong>{entry.name || NO_VALUE}</strong> },
        { key: 'shopTypeName', label: 'Typ' },
        { key: 'place', label: 'Ortschaft', render: (entry) => placeName(entry) ?? NO_VALUE },
        { key: 'employees', label: 'Mitarbeiter', render: countCell('employees') },
        { key: 'customers', label: 'Kunden', render: countCell('customers') },
        { key: 'items', label: 'Items', render: (entry) => <ItemCount counts={entry.counts} /> },
    ];

    return (
        <div className="shop-list">
            <h3>Shops ({deletableShopIds(entries).length})</h3>
            <ShopBulkBar removal={removal} entries={entries} />
            <EntityList
                rows={entries}
                columns={columns}
                getRowKey={(entry) => entry.id}
                onSelect={onSelect}
                onDoubleClick={onDoubleClick}
                isSelected={(entry) => entry.id === selectedId}
                emptyText="Keine Shops für diesen Filter."
                className="shop-list__table"
            />
        </div>
    );
}
