import { useState } from 'react';
import Modal from '@/core/ui/modal/Modal.jsx';
import { CLOSE_ON } from '@/core/ui/modal/closeOn.js';
import { sortedByLabel } from '@/core/usecase/sorting.js';

/**
 * Chooses the clan that becomes the core of the faction. The clan stays; its roles and NPCs then stand directly
 * under the faction, and its note is appended to the note of the faction.
 */
export default function ClanMergeDialog({ faction, clans, onConfirm, onCancel }) {
    const sameName = clans.find((clan) => clan.name?.toLowerCase() === faction.name?.toLowerCase());
    const [clanId, setClanId] = useState(sameName ? String(sameName.id) : '');
    const submit = (event) => {
        event.preventDefault();
        if (clanId) onConfirm(Number(clanId));
    };

    return (
        <Modal onClose={onCancel} closeOn={CLOSE_ON.OVERLAY} contentClassName="world-dialog">
            <form onSubmit={submit} onKeyDown={(event) => { if (event.key === 'Escape') onCancel(); }}>
                <h3>Clan mit „{faction.name}“ zusammenführen</h3>
                <label>
                    Clan
                    <select value={clanId} onChange={(event) => setClanId(event.target.value)} autoFocus>
                        <option value="">Clan wählen</option>
                        {sortedByLabel(clans, (clan) => clan.name).map((clan) => <option key={clan.id} value={clan.id}>{clan.name}</option>)}
                    </select>
                </label>
                <p className="world-hint">
                    Der Clan bleibt bestehen; NPCs behalten Clan und Rolle. Rollen und NPCs stehen danach direkt unter der
                    Fraktion. Die Notiz des Clans wird an die Notiz der Fraktion angehängt und danach gelöscht.
                </p>
                <div className="world-dialog__buttons">
                    <button type="button" onClick={onCancel}>Abbrechen</button>
                    <button type="submit" disabled={!clanId}>Zusammenführen</button>
                </div>
            </form>
        </Modal>
    );
}
