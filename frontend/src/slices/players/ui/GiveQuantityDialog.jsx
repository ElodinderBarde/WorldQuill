import { useState } from 'react';
import Modal from '@/core/ui/modal/Modal.jsx';
import { CLOSE_ON } from '@/core/ui/modal/closeOn.js';
import { amountToGive } from '../usecase/inventoryTransfer.js';

/** Asks how many pieces of a stack go to the target. onConfirm(amount). */
export default function GiveQuantityDialog({ entry, targetLabel, onConfirm, onCancel }) {
    const [input, setInput] = useState(String(entry.quantity));

    const submit = (event) => {
        event.preventDefault();
        onConfirm(amountToGive(input, entry.quantity));
    };

    return (
        <Modal onClose={onCancel} closeOn={CLOSE_ON.OVERLAY} showCloseButton>
            <form className="give-quantity" onSubmit={submit}>
                <h3>{entry.name} an {targetLabel}</h3>
                <label>
                    Menge (von {entry.quantity})
                    <input type="number" min={1} max={entry.quantity} value={input} autoFocus
                           onChange={(event) => setInput(event.target.value)} />
                </label>
                <div className="give-quantity__actions">
                    <button type="button" onClick={onCancel}>Abbrechen</button>
                    <button type="submit">Geben</button>
                </div>
            </form>
        </Modal>
    );
}
