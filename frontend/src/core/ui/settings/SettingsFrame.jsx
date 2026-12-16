import { useContext } from 'react';
import Modal from '@/core/ui/modal/Modal.jsx';
import { CLOSE_ON } from '@/core/ui/modal/closeOn.js';
import { SettingsEmbedContext } from './settingsEmbedContext.js';

/** Frame of a settings panel: its own modal, or only the content inside a tab of the settings dialog. */
export default function SettingsFrame({ onClose, className, children }) {
    const embedded = useContext(SettingsEmbedContext);
    if (embedded) return <div className={`settings-tab-panel ${className}`}>{children}</div>;
    return (
        <Modal onClose={onClose} closeOn={CLOSE_ON.OVERLAY} contentClassName={className} showCloseButton>
            {children}
        </Modal>
    );
}
