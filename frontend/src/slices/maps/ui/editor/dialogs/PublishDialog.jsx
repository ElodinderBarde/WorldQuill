import { useState } from 'react';

import { Dialog } from '../../common/Controls.jsx';
import { initialPublication, NO_PUBLICATION, publicationRequest } from '../../../usecase/publicationReport.js';
import { useGeneratedDrafts } from '../../../usecase/useGeneratedDrafts.js';

const CHOICES = [
    { key: 'markers', label: 'Markierungen auf der Ortskarte setzen oder verschieben (Gebäude mit Flag)' },
    { key: 'shops', label: 'Shops für Gebäude mit Shop-Typ erstellen (nur fehlende)' },
    { key: 'npcs', label: 'NPCs erstellen: Personal neuer Shops, Tagesablauf nach den Siedlungsregeln' },
];

/**
 * Asks before publishing what the building stamps create on the place map. A map without place creates nothing.
 * Publishing again creates no second marker or shop for the same stamp. With NPCs and inhabitants the empty dwellings
 * get families; the generator of a settlement prefills its population.
 * onConfirm(publication, interiors): interiors are the generated interior drafts to publish with the town map.
 */
export default function PublishDialog({ map, document, busy, onCancel, onConfirm }) {
    const [publication, setPublication] = useState(() => initialPublication(document));
    const hasPlace = map.placeId != null;
    const set = (key, value) => setPublication((current) => ({ ...current, [key]: value }));
    // Interiors remember the live town map; before its first publication the town draft itself.
    const interiorDrafts = useGeneratedDrafts(map.draftOfId ?? map.id);
    const [withInteriors, setWithInteriors] = useState(true);
    return (
        <Dialog
            title="Veröffentlichen"
            onClose={onCancel}
            footer={(
                <>
                    <button type="button" className="mm-button" onClick={onCancel} disabled={busy}>Abbrechen</button>
                    <button type="button" className="mm-button mm-button--primary" disabled={busy}
                            onClick={() => onConfirm(hasPlace ? publicationRequest(publication) : NO_PUBLICATION, withInteriors ? interiorDrafts : [])}>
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
                    <label className="mm-check">
                        <input type="checkbox" checked={Boolean(publication.stock)} disabled={busy || !publication.shops}
                               onChange={(event) => set('stock', event.target.checked)} />
                        Sortiment für neue Shops aus den Vorlagen des Shop-Typs anlegen
                    </label>
                    <label className="mm-field">
                        <span>Einwohner für die Wohnhäuser (leer: keine Familien)</span>
                        <input type="number" min="0" step="1" inputMode="numeric" value={publication.population ?? ''}
                               disabled={busy || !publication.npcs}
                               onChange={(event) => set('population', event.target.value === '' ? null : Number(event.target.value))} />
                    </label>
                    <p className="mm-hint">
                        Leere Wohnhäuser (Häuser ohne Gebäude-Flag) bekommen Familien. Das Personal der Shops wohnt in diesen
                        Familien. Dazu kommen einige Reisende als Gäste. Bewohnte Häuser erhalten eine Markierung auf der
                        Ebene «Wohnhäuser», die anfangs ausgeblendet ist.
                    </p>
                </fieldset>
            ) : (
                <p>Die Karte hat keine Ortschaft. Markierungen, Shops und NPCs entstehen erst mit einer Ortschaft.</p>
            )}
            {interiorDrafts.length > 0 && (
                <label className="mm-check">
                    <input type="checkbox" checked={withInteriors} disabled={busy} onChange={(event) => setWithInteriors(event.target.checked)} />
                    Generierte Interieurs mitveröffentlichen ({interiorDrafts.length === 1 ? '1 Entwurf' : `${interiorDrafts.length} Entwürfe`}). Jeder Shop zeigt dann sein Interieur.
                </label>
            )}
        </Dialog>
    );
}
