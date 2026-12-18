import { useState } from 'react';
import Modal from '@/core/ui/modal/Modal.jsx';
import { CLOSE_ON } from '@/core/ui/modal/closeOn.js';

// Same limit as the backend (WorldEntryInteractor.MAX_NAME_LENGTH).
const MAX_NAME_LENGTH = 50;

/**
 * Asks for the name of a new entry. Enter confirms, Escape cancels.
 * typeOptions ([{ value, label }], optional): a choice "Ortstyp" (new sub-place); onConfirm(name, type).
 */
export default function NameDialog({ title, typeOptions = null, onConfirm, onCancel }) {
    const [name, setName] = useState('');
    const [type, setType] = useState(typeOptions?.[0]?.value ?? null);
    const submit = (event) => {
        event.preventDefault();
        if (name.trim()) onConfirm(name.trim(), type);
    };

    return (
        <Modal onClose={onCancel} closeOn={CLOSE_ON.OVERLAY} contentClassName="world-dialog">
            <form onSubmit={submit} onKeyDown={(event) => { if (event.key === 'Escape') onCancel(); }}>
                <h3>{title}</h3>
                <label>
                    Name
                    <input value={name} onChange={(event) => setName(event.target.value)} autoFocus maxLength={MAX_NAME_LENGTH} />
                </label>
                {typeOptions && (
                    <label>
                        Ortstyp
                        <select value={type ?? ''} onChange={(event) => setType(event.target.value)}>
                            {typeOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                        </select>
                    </label>
                )}
                <div className="world-dialog__buttons">
                    <button type="button" onClick={onCancel}>Abbrechen</button>
                    <button type="submit" disabled={!name.trim()}>Anlegen</button>
                </div>
            </form>
        </Modal>
    );
}
