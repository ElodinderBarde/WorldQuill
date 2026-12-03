import ItemPickerModal from '@/slices/item/ui/ItemPickerModal.jsx';
import { addShopItems } from '../../framework/api/shopGateway.js';

/** Manual item selection for the shop stock. */
export default function AddItemsModal({ shopId, onClose }) {
    return (
        <ItemPickerModal
            title="🛒 Items hinzufügen"
            confirmLabel="Ausgewählte Items hinzufügen"
            onConfirm={(chosen) => addShopItems(chosen.map((entry) => ({ shopId, ...entry })))}
            onClose={onClose}
        />
    );
}
