import Modal from '@/core/ui/modal/Modal.jsx';
import './NotesModal.css';

const DISCARD_QUESTION = 'Änderungen verwerfen?\nDiese können nicht rückgängig gemacht werden!';
const SAVE_QUESTION = 'Änderungen speichern?\nDiese können nicht rückgängig gemacht werden!';

/**
 * Modal with a large text area for notes. The state lives in the caller.
 * With confirmChanges the user confirms save and discard of changed text.
 */
export default function NotesModal({
    title,
    subtitle,
    value,
    onChange,
    isDirty = false,
    onSave,
    onClose,
    confirmChanges = false,
    lockBodyScroll = false,
    overlayClassName = 'modal-overlay',
    contentClassName = 'modal-container',
    textareaClassName = 'modal-textarea',
    buttonRowClassName = 'modal-buttons',
    saveButtonClassName = 'modal-btn save',
    cancelButtonClassName = 'modal-btn cancel',
    cancelLabel = 'Abbrechen',
}) {
    const needsConfirmation = confirmChanges && isDirty;

    function handleCancel() {
        if (needsConfirmation && !window.confirm(DISCARD_QUESTION)) return;
        onClose();
    }

    function handleSave() {
        if (needsConfirmation && !window.confirm(SAVE_QUESTION)) return;
        onSave(value);
    }

    return (
        <Modal
            onClose={onClose}
            overlayClassName={overlayClassName}
            contentClassName={contentClassName}
            lockBodyScroll={lockBodyScroll}
        >
            {title && <h3>{title}</h3>}
            {subtitle && <p><b>{subtitle}</b></p>}

            <textarea
                className={textareaClassName}
                value={value}
                onChange={(event) => onChange(event.target.value)}
            />

            <div className={buttonRowClassName}>
                <button type="button" className={cancelButtonClassName} onClick={handleCancel}>{cancelLabel}</button>
                <button type="button" className={saveButtonClassName} onClick={handleSave}>Speichern</button>
            </div>
        </Modal>
    );
}
