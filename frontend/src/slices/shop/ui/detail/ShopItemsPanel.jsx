import { useState } from 'react';
import EntityList from '@/core/ui/list/EntityList.jsx';
import { useCurrency } from '@/slices/world/usecase/useCurrency.js';
import { useShopInventory } from '../../usecase/useShopInventory.js';
import AddItemsModal from './AddItemsModal.jsx';
import AddPresetItemsModal from './AddPresetItemsModal.jsx';

const EVEN_ROW_COLOR = 'var(--rq-surface-color)';
const ODD_ROW_COLOR = 'color-mix(in srgb, var(--rq-surface-color) 50%, var(--rq-page-bg-color))';
const SELECTED_OUTLINE = '2px solid var(--rq-accent-color)';

const shopItemColumns = (formatPrice) => [
    { key: 'name', label: 'Name', render: (shopItem) => shopItem.item?.name || 'Unbekannt' },
    { key: 'priceCopper', label: 'Preis', render: (shopItem) => formatPrice(shopItem.item?.priceCopper) },
    { key: 'itemType', label: 'Typ', render: (shopItem) => shopItem.item?.itemType || '-' },
    { key: 'rarity', label: 'Seltenheit', render: (shopItem) => shopItem.item?.rarity || '-' },
    { key: 'quantity', label: 'Menge', render: (shopItem) => shopItem.quantity ?? '-' },
];

const MODAL = { NONE: null, ADD: 'add', PRESET: 'preset' };

/** Stock of a shop on the shop detail page. */
export default function ShopItemsPanel({ shopId }) {
    const inventory = useShopInventory(shopId);
    const currency = useCurrency();
    const [openModal, setOpenModal] = useState(MODAL.NONE);

    const closeModal = () => {
        setOpenModal(MODAL.NONE);
        inventory.reload();
    };

    if (inventory.loading) return <p>Lade Items...</p>;

    const noSelection = inventory.selectedShopItemId === null;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%', justifyContent: 'space-between' }}>
            <div style={{ overflowY: 'auto', flexGrow: 1 }}>
                {inventory.shopItems.length === 0 ? (
                    <p>Das Geschäft ist zur Zeit ausverkauft.</p>
                ) : (
                    <EntityList
                        rows={inventory.shopItems}
                        columns={shopItemColumns(currency.format)}
                        getRowKey={(shopItem, index) => shopItem.shopItemId ?? index}
                        onSelect={(shopItem) => inventory.toggleSelection(shopItem.shopItemId)}
                        isSelected={(shopItem) => shopItem.shopItemId === inventory.selectedShopItemId}
                        getRowStyle={(shopItem, index, selected) => ({
                            backgroundColor: index % 2 === 0 ? EVEN_ROW_COLOR : ODD_ROW_COLOR,
                            outline: selected ? SELECTED_OUTLINE : 'none',
                        })}
                        expandedRowKey={inventory.selectedShopItemId}
                        renderExpandedRow={(shopItem) => (
                            <><strong>Beschreibung:</strong> {shopItem.item?.description || 'Keine Beschreibung vorhanden.'}</>
                        )}
                    />
                )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.5rem' }}>
                <button type="button" className="form-button" onClick={inventory.increase} disabled={noSelection}>+ Element</button>
                <button type="button" className="form-button" onClick={inventory.decrease} disabled={noSelection}>- Element</button>
            </div>

            <div>
                <button type="button" className="form-button" onClick={() => setOpenModal(MODAL.PRESET)}>Preset verwenden</button>
            </div>
            <div>
                <button type="button" className="form-button" onClick={() => setOpenModal(MODAL.ADD)}>Item hinzufügen</button>
            </div>

            {openModal === MODAL.PRESET && <AddPresetItemsModal shopId={shopId} onClose={closeModal} />}
            {openModal === MODAL.ADD && <AddItemsModal shopId={shopId} onClose={closeModal} />}
        </div>
    );
}
