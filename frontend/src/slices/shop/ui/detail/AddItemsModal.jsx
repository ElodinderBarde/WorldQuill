import Modal from '@/core/ui/modal/Modal.jsx';
import EntityList from '@/core/ui/list/EntityList.jsx';
import ItemFilterPanel from '@/slices/item/ui/ItemFilterPanel.jsx';
import { useItemLookups } from '@/slices/item/usecase/useItemLookups.js';
import { useState } from 'react';
import { useAddItems } from '../../usecase/useAddItems.js';
import { CLOSE_BUTTON_STYLE, CONTENT_STYLE, OVERLAY_STYLE, WIDE_BUTTON_STYLE } from '../shopModalStyles.js';

const itemKey = (item, index) => item.id ?? index;

export default function AddItemsModal({ shopId, onClose }) {
    const lookups = useItemLookups();
    const addItems = useAddItems(shopId, onClose);
    const [expandedKey, setExpandedKey] = useState(null);

    const columns = [
        {
            key: 'selected',
            label: '✔',
            render: (item) => (
                <input
                    type="checkbox"
                    checked={addItems.quantities[item.id] != null}
                    onChange={() => addItems.toggleItem(item.id)}
                    onClick={(event) => event.stopPropagation()}
                />
            ),
        },
        { key: 'name', label: 'Name' },
        { key: 'price', label: 'Preis', render: (item) => `${item.price}g` },
        { key: 'typ', label: 'Typ' },
        { key: 'seltenheit', label: 'Seltenheit' },
        {
            key: 'quantity',
            label: 'Menge',
            render: (item) => (addItems.quantities[item.id] != null ? (
                <input
                    type="number"
                    min="1"
                    value={addItems.quantities[item.id]}
                    onChange={(event) => addItems.setQuantity(item.id, parseInt(event.target.value, 10))}
                    onClick={(event) => event.stopPropagation()}
                    style={{ width: '50px' }}
                />
            ) : '-'),
        },
    ];

    return (
        <Modal onClose={onClose} overlayStyle={OVERLAY_STYLE} contentStyle={CONTENT_STYLE}
            overlayClassName="" contentClassName="" showCloseButton closeButtonStyle={CLOSE_BUTTON_STYLE}>
            <h3>🛒 Items hinzufügen</h3>

            <ItemFilterPanel lookups={lookups} values={addItems.filters} onChange={addItems.setFilter} />

            <div style={{ maxHeight: '60vh', overflowY: 'auto', marginTop: '1rem' }}>
                <EntityList
                    rows={addItems.items}
                    columns={columns}
                    getRowKey={itemKey}
                    onSelect={(item) => {
                        const key = itemKey(item);
                        setExpandedKey((current) => (current === key ? null : key));
                    }}
                    expandedRowKey={expandedKey}
                    renderExpandedRow={(item) => (
                        <><strong>Beschreibung:</strong> {item.beschreibung || 'Keine Beschreibung vorhanden.'}</>
                    )}
                    emptyText={null}
                />
            </div>

            <button type="button" onClick={addItems.submit} style={{ ...WIDE_BUTTON_STYLE, marginTop: '1rem' }}>
                Ausgewählte Items hinzufügen
            </button>
        </Modal>
    );
}
