import Modal from '@/core/ui/modal/Modal.jsx';
import { CLOSE_ON } from '@/core/ui/modal/closeOn.js';
import { useClanCreate } from '../usecase/useClanCreate.js';

/** Creates a clan in a world: name, world and family clan. The seat follows in "Bearbeiten". */
export default function ClanCreateModal({ onCreated, onClose }) {
    const dialog = useClanCreate(onCreated);
    const { form, worlds, status } = dialog;

    return (
        <Modal onClose={onClose} closeOn={CLOSE_ON.OVERLAY} showCloseButton>
            <form className="clan-edit" onSubmit={(event) => { event.preventDefault(); if (dialog.canCreate) dialog.create(); }}>
                <h3>Neuer Clan</h3>
                <label>
                    Name
                    <input value={form.name} onChange={(event) => dialog.change('name', event.target.value)} autoFocus />
                </label>
                <label>
                    Welt
                    <select value={form.worldId ?? ''}
                        onChange={(event) => dialog.change('worldId', event.target.value ? Number(event.target.value) : null)}>
                        {worlds.length === 0 && <option value="">Keine Welt vorhanden</option>}
                        {worlds.map((world) => <option key={world.id} value={world.id}>{world.campaignName}</option>)}
                    </select>
                </label>
                <label className="clan-edit__check">
                    <input type="checkbox" checked={form.isFamilyClan}
                        onChange={(event) => dialog.change('isFamilyClan', event.target.checked)} />
                    Familienclan
                </label>
                {worlds.length === 0 && <p className="clan-edit__error">Lege zuerst eine Welt an.</p>}
                {status.error && <p className="clan-edit__error">{status.error}</p>}
                <div className="clan-edit__buttons">
                    <button type="button" onClick={onClose}>Abbrechen</button>
                    <button type="submit" disabled={!dialog.canCreate}>Anlegen</button>
                </div>
            </form>
        </Modal>
    );
}
