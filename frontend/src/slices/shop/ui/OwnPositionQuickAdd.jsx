import { MAX_POSITION_NAME_LENGTH } from '../usecase/shopPositions.js';
import { usePositionQuickAdd } from '../usecase/usePositionQuickAdd.js';
import './OwnPositionQuickAdd.css';

/**
 * "+ eigene Position" next to a position select: creates an own position of the user and hands it to onCreated,
 * which selects it. No <form>: it sits inside other forms (NPC page). Rename and delete: settings, entry "Positionen".
 */
export default function OwnPositionQuickAdd({ positions, onCreated, disabled = false }) {
    const quickAdd = usePositionQuickAdd(positions, onCreated);

    if (!quickAdd.open) {
        return (
            <button type="button" className="own-position-add__open" disabled={disabled} onClick={quickAdd.start}
                    title="Eigene Position anlegen; nur du siehst sie">
                + eigene Position
            </button>
        );
    }

    const submitOnEnter = (event) => {
        if (event.key !== 'Enter') return;
        event.preventDefault();
        quickAdd.submit();
    };

    return (
        <span className="own-position-add">
            <input value={quickAdd.name} maxLength={MAX_POSITION_NAME_LENGTH} placeholder="Neue eigene Position"
                   aria-label="Neue eigene Position" autoFocus disabled={quickAdd.busy}
                   onChange={(event) => quickAdd.changeName(event.target.value)} onKeyDown={submitOnEnter} />
            <button type="button" disabled={quickAdd.busy} onClick={quickAdd.submit}>Anlegen</button>
            <button type="button" disabled={quickAdd.busy} onClick={quickAdd.close}>Abbrechen</button>
            {quickAdd.error && <span className="own-position-add__error" role="alert">{quickAdd.error}</span>}
        </span>
    );
}
