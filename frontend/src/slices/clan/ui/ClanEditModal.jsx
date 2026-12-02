import Modal from '@/core/ui/modal/Modal.jsx';
import { CLOSE_ON } from '@/core/ui/modal/closeOn.js';
import { toLocationDisplayName } from '@/slices/world/adapter/locationConverter.js';
import { useClanEdit } from '../usecase/useClanEdit.js';
import { sortedByLabel } from '@/core/usecase/sorting.js';

/** Edits name, family clan and seat of a clan, or deletes the clan. */
export default function ClanEditModal({ clan, onChanged, onClose }) {
    const edit = useClanEdit(clan, onChanged);
    const { form, seats, status } = edit;

    return (
        <Modal onClose={onClose} closeOn={CLOSE_ON.OVERLAY} showCloseButton>
            <form className="clan-edit" onSubmit={(event) => { event.preventDefault(); edit.save(); }}>
                <h3>Clan bearbeiten</h3>
                <label>
                    Name
                    <input value={form.name} onChange={(event) => edit.change('name', event.target.value)} autoFocus />
                </label>
                <label className="clan-edit__check">
                    <input type="checkbox" checked={form.isFamilyClan}
                        onChange={(event) => edit.change('isFamilyClan', event.target.checked)} />
                    Familienclan
                </label>
                <label>
                    Hauptsitz
                    <select value={form.locationId} onChange={(event) => edit.change('locationId', event.target.value)}>
                        <option value="">Kein Hauptsitz</option>
                        <optgroup label="Städte">
                            {sortedByLabel(seats.cities, toLocationDisplayName).map((location) => (
                                <option key={location.locationId} value={location.locationId}>{toLocationDisplayName(location)}</option>
                            ))}
                        </optgroup>
                        <optgroup label="Dörfer">
                            {sortedByLabel(seats.villages, toLocationDisplayName).map((location) => (
                                <option key={location.locationId} value={location.locationId}>{toLocationDisplayName(location)}</option>
                            ))}
                        </optgroup>
                    </select>
                </label>
                {status.error && <p className="clan-edit__error">{status.error}</p>}
                <div className="clan-edit__buttons">
                    <button type="button" className="clan-edit__delete" disabled={status.busy} onClick={edit.remove}>
                        Clan löschen
                    </button>
                    <button type="button" onClick={onClose}>Abbrechen</button>
                    <button type="submit" disabled={!edit.canSave}>Speichern</button>
                </div>
            </form>
        </Modal>
    );
}
