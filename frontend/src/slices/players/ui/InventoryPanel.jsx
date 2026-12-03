import { useState } from 'react';
import ItemPickerModal from '@/slices/item/ui/ItemPickerModal.jsx';
import { useInventory } from '../usecase/useInventory.js';
import { sortedByLabel } from '@/core/usecase/sorting.js';
import { useDraggableEntry } from './useInventoryDrag.js';
import { useGiveRequest } from './useGiveRequest.jsx';

/** One entry; draggable onto other holders when the page offers drag and drop. */
function InventoryEntry({ entry, inventory, targets, onGive }) {
    const give = (holder, quantity) => inventory.give(entry, holder, quantity);
    const dragProps = useDraggableEntry(entry, give);

    return (
        <li {...dragProps}>
            <span className="inventory-panel__name" title={[entry.itemType, entry.rarity, entry.note].filter(Boolean).join(' · ')}>
                {entry.name}
            </span>
            <span className="inventory-panel__quantity">
                <button type="button" onClick={() => inventory.setQuantity(entry, entry.quantity - 1)} aria-label="weniger">−</button>
                {entry.quantity}
                <button type="button" onClick={() => inventory.setQuantity(entry, entry.quantity + 1)} aria-label="mehr">+</button>
            </span>
            {targets.length > 0 && (
                <select value="" aria-label="Geben an" onChange={(event) => {
                    const target = targets[Number(event.target.value)];
                    if (target) onGive(entry, give, target);
                }}>
                    <option value="">geben …</option>
                    {targets.map((target, index) => <option key={target.label} value={index}>{target.label}</option>)}
                </select>
            )}
            <button type="button" className="inventory-panel__remove" onClick={() => inventory.remove(entry)} aria-label="Entfernen">✕</button>
        </li>
    );
}

/**
 * Inventory of a character or of the party. New entries: an item of the catalog (suggestions) or a free text.
 * targets: other holders [{ label, holder }] for "geben" (e.g. into the group inventory). A stack asks for the amount.
 */
export default function InventoryPanel({ holder, title = 'Inventar', targets = [] }) {
    const inventory = useInventory(holder);
    const [text, setText] = useState('');
    const [quantity, setQuantity] = useState(1);
    const [pickerOpen, setPickerOpen] = useState(false);
    const giveRequest = useGiveRequest();
    const listId = `inventory-items-${holder.playerCharacterId ?? `p${holder.partyId}`}`;

    const submit = (event) => {
        event.preventDefault();
        if (!text.trim()) return;
        inventory.add(text, quantity, null);
        setText('');
        setQuantity(1);
    };

    return (
        <section className="inventory-panel">
            <h4>{title}</h4>
            {inventory.message && <p className="players-panel__status players-panel__status--error">{inventory.message}</p>}
            {inventory.entries.length === 0 && <p className="players-panel__hint">Leer.</p>}
            <ul className="inventory-panel__list">
                {inventory.entries.map((entry) => (
                    <InventoryEntry key={entry.id} entry={entry} inventory={inventory} targets={targets} onGive={giveRequest.request} />
                ))}
            </ul>
            <form className="inventory-panel__add" onSubmit={submit}>
                <input list={listId} value={text} onChange={(event) => setText(event.target.value)} placeholder="Item suchen oder freier Text" />
                <datalist id={listId}>
                    {sortedByLabel(inventory.catalog, (item) => item.itemName ?? item.name).map((item) => <option key={item.id} value={item.itemName ?? item.name} />)}
                </datalist>
                <input type="number" min={1} value={quantity} onChange={(event) => setQuantity(Math.max(1, Number(event.target.value) || 1))}
                    aria-label="Menge" />
                <button type="submit" disabled={!text.trim()}>Hinzufügen</button>
                <button type="button" onClick={() => setPickerOpen(true)} title="Mehrere Items aus dem Katalog wählen">Katalog …</button>
            </form>
            {pickerOpen && (
                <ItemPickerModal title={`Items für ${title}`} confirmLabel="Ausgewählte Items hinzufügen"
                    onConfirm={inventory.addChosen} onClose={() => setPickerOpen(false)} />
            )}
            {giveRequest.dialog}
        </section>
    );
}
