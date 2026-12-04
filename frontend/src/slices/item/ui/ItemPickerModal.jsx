import { useState } from 'react';
import Modal from '@/core/ui/modal/Modal.jsx';
import EntityList from '@/core/ui/list/EntityList.jsx';
import ItemFilterPanel from './ItemFilterPanel.jsx';
import { useItemLookups } from '../usecase/useItemLookups.js';
import { useItemPicker } from '../usecase/useItemPicker.js';
import { useCurrency } from '@/slices/world/usecase/useCurrency.js';
import { CLOSE_BUTTON_STYLE, CONTENT_STYLE, OVERLAY_STYLE, WIDE_BUTTON_STYLE } from './itemModalStyles.js';

const itemKey = (item, index) => item.id ?? index;

/**
 * Picks items of the catalog with a quantity each (shop stock, inventory of a player).
 * onConfirm(chosen): chosen = [{ itemId, quantity }]; a rejected promise keeps the modal open.
 */
export default function ItemPickerModal({ title, confirmLabel, onConfirm, onClose }) {
    const lookups = useItemLookups();
    const picker = useItemPicker();
    const currency = useCurrency();
    const [expandedKey, setExpandedKey] = useState(null);
    const [busy, setBusy] = useState(false);

    const confirm = async () => {
        if (picker.chosen.length === 0) {
            alert('Bitte wähle mindestens ein Item mit Menge aus.');
            return;
        }
        setBusy(true);
        try {
            await onConfirm(picker.chosen);
            onClose();
        } catch (err) {
            console.error('Fehler beim Hinzufügen:', err);
            alert('Fehler beim Hinzufügen.');
        } finally {
            setBusy(false);
        }
    };

    const columns = [
        {
            key: 'selected',
            label: '✔',
            render: (item) => (
                <input
                    type="checkbox"
                    aria-label={`${item.name} wählen`}
                    checked={picker.quantities[item.id] != null}
                    onChange={() => picker.toggleItem(item.id)}
                    onClick={(event) => event.stopPropagation()}
                />
            ),
        },
        { key: 'name', label: 'Name' },
        { key: 'priceCopper', label: 'Preis', render: (item) => currency.format(item.priceCopper) },
        { key: 'itemType', label: 'Typ' },
        { key: 'rarity', label: 'Seltenheit' },
        {
            key: 'quantity',
            label: 'Menge',
            render: (item) => (picker.quantities[item.id] != null ? (
                <input
                    type="number"
                    min="1"
                    aria-label={`Menge ${item.name}`}
                    value={picker.quantities[item.id]}
                    onChange={(event) => picker.setQuantity(item.id, parseInt(event.target.value, 10))}
                    onClick={(event) => event.stopPropagation()}
                    style={{ width: '50px' }}
                />
            ) : '-'),
        },
    ];

    return (
        <Modal onClose={onClose} overlayStyle={OVERLAY_STYLE} contentStyle={CONTENT_STYLE}
            overlayClassName="" contentClassName="" showCloseButton closeButtonStyle={CLOSE_BUTTON_STYLE}>
            <h3>{title}</h3>

            <ItemFilterPanel lookups={lookups} values={picker.filters} onChange={picker.setFilter} />

            <div style={{ maxHeight: '60vh', overflowY: 'auto', marginTop: '1rem' }}>
                <EntityList
                    rows={picker.items}
                    columns={columns}
                    getRowKey={itemKey}
                    onSelect={(item) => {
                        const key = itemKey(item);
                        setExpandedKey((current) => (current === key ? null : key));
                    }}
                    expandedRowKey={expandedKey}
                    renderExpandedRow={(item) => (
                        <><strong>Beschreibung:</strong> {item.description || 'Keine Beschreibung vorhanden.'}</>
                    )}
                    emptyText={null}
                />
            </div>

            <button type="button" onClick={confirm} disabled={busy} style={{ ...WIDE_BUTTON_STYLE, marginTop: '1rem' }}>
                {confirmLabel}
            </button>
        </Modal>
    );
}
