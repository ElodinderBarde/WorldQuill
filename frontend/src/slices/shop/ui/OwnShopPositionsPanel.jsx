import { useState } from 'react';
import Modal from '@/core/ui/modal/Modal.jsx';
import { CLOSE_ON } from '@/core/ui/modal/closeOn.js';
import { MAX_POSITION_NAME_LENGTH } from '../usecase/shopPositions.js';
import { useOwnShopPositions } from '../usecase/useOwnShopPositions.js';
import './OwnShopPositionsPanel.css';

/** One own position: name, rename in place, delete. */
function OwnPositionRow({ position, busy, onRename, onRemove }) {
    const [draft, setDraft] = useState(null);

    if (draft === null) {
        return (
            <li>
                <span className="own-positions__name">{position.position}</span>
                <button type="button" disabled={busy} onClick={() => setDraft(position.position ?? '')}>Umbenennen</button>
                <button type="button" disabled={busy} onClick={() => onRemove(position)}
                        aria-label={`${position.position} löschen`} title="Löschen">✕</button>
            </li>
        );
    }

    const save = async (event) => {
        event.preventDefault();
        if (await onRename(position, draft)) setDraft(null);
    };

    return (
        <li>
            <form className="own-positions__rename" onSubmit={save}>
                <input value={draft} maxLength={MAX_POSITION_NAME_LENGTH} aria-label="Neuer Name" autoFocus disabled={busy}
                       onChange={(event) => setDraft(event.target.value)} />
                <button type="submit" disabled={busy}>Speichern</button>
                <button type="button" disabled={busy} onClick={() => setDraft(null)}>Abbrechen</button>
            </form>
        </li>
    );
}

function CreateForm({ busy, onCreate }) {
    const [name, setName] = useState('');

    const submit = async (event) => {
        event.preventDefault();
        if (await onCreate(name)) setName('');
    };

    return (
        <form className="own-positions__create" onSubmit={submit}>
            <input value={name} maxLength={MAX_POSITION_NAME_LENGTH} placeholder="Neue eigene Position"
                   aria-label="Neue eigene Position" disabled={busy} onChange={(event) => setName(event.target.value)} />
            <button type="submit" disabled={busy}>Anlegen</button>
        </form>
    );
}

/**
 * Settings entry "Positionen": own positions of shop employees, visible only to their owner. The global positions
 * (for all users) change on the admin page. A position that an NPC has cannot be deleted (rename it instead).
 */
export default function OwnShopPositionsPanel({ onClose }) {
    const { own, loading, status, create, rename, remove } = useOwnShopPositions();

    return (
        <Modal onClose={onClose} closeOn={CLOSE_ON.OVERLAY} contentClassName="own-positions" showCloseButton>
            <h2>Eigene Positionen</h2>
            <p>Positionen für Mitarbeiter in Shops, die nur du siehst. Die allgemeinen Positionen legt ein Admin fest.</p>
            {own.length === 0
                ? !loading && <p className="rq-hint">Noch keine eigenen Positionen.</p>
                : (
                    <ul className="own-positions__list">
                        {own.map((position) => (
                            <OwnPositionRow key={position.id} position={position} busy={status.busy}
                                            onRename={rename} onRemove={remove} />
                        ))}
                    </ul>
                )}
            <h3>Neue Position</h3>
            <CreateForm busy={status.busy || loading} onCreate={create} />
            {status.error && <p className="own-positions__error" role="alert">{status.error}</p>}
        </Modal>
    );
}
