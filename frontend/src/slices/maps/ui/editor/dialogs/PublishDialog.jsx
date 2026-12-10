import { useState } from 'react';

import { Dialog } from '../../common/Controls.jsx';
import { DEFAULT_PUBLICATION, NO_PUBLICATION } from '../../../usecase/publicationReport.js';

const CHOICES = [
    { key: 'markers', label: 'Markierungen auf der Ortskarte setzen oder verschieben (Gebäude mit Flag)' },
    { key: 'shops', label: 'Shops für Gebäude mit Shop-Typ erstellen (nur fehlende)' },
    { key: 'npcs', label: 'NPCs als Personal für neue Shops erstellen' },
];

/**
 * Asks before publishing what the building stamps create on the place map. A map without place creates nothing.
 * Publishing again creates no second marker or shop for the same stamp.
 */
export default function PublishDialog({ map, busy, onCancel, onConfirm }) {
    const [publication, setPublication] = useState(DEFAULT_PUBLICATION);
    const hasPlace = map.placeId != null;
    const set = (key, value) => setPublication((current) => ({ ...current, [key]: value }));
    return (
        <Dialog
            title="Veröffentlichen"
            onClose={onCancel}
            footer={(
                <>
                    <button type="button" className="mm-button" onClick={onCancel} disabled={busy}>Abbrechen</button>
                    <button type="button" className="mm-button mm-button--primary" disabled={busy}
                            onClick={() => onConfirm(hasPlace ? publication : NO_PUBLICATION)}>
                        Veröffentlichen
                    </button>
                </>
            )}
        >
            <p>
                {map.draftOfId
                    ? 'Die Änderungen ersetzen die live Karte. Der Entwurf wird danach entfernt.'
                    : 'Die Karte wird live. Weitere Änderungen machst du danach in einem neuen Entwurf.'}
            </p>
            {hasPlace ? (
                <fieldset className="mm-publish-choices">
                    <legend>Für die Ortskarte erzeugen oder aktualisieren</legend>
                    {CHOICES.map((choice) => (
                        <label key={choice.key} className="mm-check">
                            <input type="checkbox" checked={publication[choice.key]} disabled={busy}
                                   onChange={(event) => set(choice.key, event.target.checked)} />
                            {choice.label}
                        </label>
                    ))}
                </fieldset>
            ) : (
                <p>Die Karte hat keine Ortschaft. Markierungen, Shops und NPCs entstehen erst mit einer Ortschaft.</p>
            )}
        </Dialog>
    );
}
