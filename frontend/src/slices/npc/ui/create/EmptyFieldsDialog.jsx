import { useState } from 'react';
import Modal from '@/core/ui/modal/Modal.jsx';

/**
 * Asks before the save of a hand-made NPC whether empty fields get random values.
 * fields: empty preset fields; labels: label per field. onFill(chosenFields), onKeepEmpty(), onCancel().
 */
export default function EmptyFieldsDialog({ fields, labels, onFill, onKeepEmpty, onCancel }) {
    const [chosen, setChosen] = useState(() => new Set(fields));
    const toggle = (field) => setChosen((current) => {
        const next = new Set(current);
        if (next.has(field)) next.delete(field); else next.add(field);
        return next;
    });

    return (
        <Modal onClose={onCancel} contentClassName="modal-box">
            <h2>{fields.length} Felder sind leer</h2>
            <p>Sollen die gewählten Felder zufällig passend zu Volk und Geschlecht gefüllt werden?</p>
            <ul className="empty-fields-list">
                {fields.map((field) => (
                    <li key={field}>
                        <label>
                            <input type="checkbox" checked={chosen.has(field)} onChange={() => toggle(field)} />
                            {' '}{(labels[field] ?? field).replace(/:$/, '')}
                        </label>
                    </li>
                ))}
            </ul>
            <div className="empty-fields-actions">
                <button type="button" onClick={() => onFill([...chosen])} disabled={chosen.size === 0}>Füllen und erstellen</button>
                <button type="button" onClick={onKeepEmpty}>Leer lassen und erstellen</button>
                <button type="button" onClick={onCancel}>Abbrechen</button>
            </div>
        </Modal>
    );
}
