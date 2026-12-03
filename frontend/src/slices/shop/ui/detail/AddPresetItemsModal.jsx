import Modal from '@/core/ui/modal/Modal.jsx';
import { useAddPresetItems } from '../../usecase/useAddPresetItems.js';
import { CLOSE_BUTTON_STYLE, CONTENT_STYLE, OVERLAY_STYLE, WIDE_BUTTON_STYLE } from '@/slices/item/ui/itemModalStyles.js';

const PRESET_CONTENT_STYLE = { ...CONTENT_STYLE, maxWidth: '400px' };

export default function AddPresetItemsModal({ shopId, onClose }) {
    const { presets, presetKey, setPresetKey, submit } = useAddPresetItems(shopId, onClose);

    return (
        <Modal onClose={onClose} overlayStyle={OVERLAY_STYLE} contentStyle={PRESET_CONTENT_STYLE}
            overlayClassName="" contentClassName="" showCloseButton closeButtonStyle={CLOSE_BUTTON_STYLE}>
            <h3>⚙️ Preset Items hinzufügen</h3>

            <select
                value={presetKey}
                onChange={(event) => setPresetKey(event.target.value)}
                style={{ width: '100%', padding: '0.5rem', marginBottom: '1rem' }}
            >
                <option value="">Preset wählen...</option>
                {Object.entries(presets).map(([key, preset]) => <option key={key} value={key}>{preset.label}</option>)}
            </select>

            <button type="button" onClick={submit} style={WIDE_BUTTON_STYLE}>Preset Items hinzufügen</button>
        </Modal>
    );
}
