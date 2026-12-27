import { useRef, useState } from 'react';
import CharacterSheetDialog from './CharacterSheetDialog.jsx';

/**
 * New character (footer of the player list, opened with +): three ways side by side, so none is overlooked.
 * D&D Beyond link (public characters), character sheet PDF of D&D Beyond, or a sheet filled in by hand
 * (any rule system, free fields with formulas).
 */
export default function CharacterImportPanel({ players }) {
    const [link, setLink] = useState('');
    const [manual, setManual] = useState(false);
    const fileRef = useRef(null);
    const { status } = players;

    const importFile = (event) => {
        const [file] = event.target.files;
        if (file) players.importPdf(file);
        // The same file can be chosen again for a second import.
        event.target.value = '';
    };

    const importLink = async (event) => {
        event.preventDefault();
        await players.importLink(link.trim());
        setLink('');
    };

    return (
        <div className="players-import">
            <div className="players-import__ways">
                <form className="players-import__way" onSubmit={importLink}>
                    <h4>D&D Beyond (Link)</h4>
                    <p className="players-panel__hint">Nur öffentliche Charaktere. „Aktualisieren“ lädt ihn später neu.</p>
                    <div className="players-import__controls">
                        <input type="url" value={link} placeholder="https://www.dndbeyond.com/characters/…"
                               onChange={(event) => setLink(event.target.value)} aria-label="D&D-Beyond-Link" />
                        <button type="submit" disabled={status.busy || !link.trim()}>Von D&D Beyond laden</button>
                    </div>
                </form>
                <div className="players-import__way">
                    <h4>Charakterbogen als PDF</h4>
                    <p className="players-panel__hint">Ausfüllbares PDF von D&D Beyond (Export „Character Sheet“). Ein zweiter Import mit demselben Namen aktualisiert den Charakter.</p>
                    <div className="players-import__controls">
                        <button type="button" disabled={status.busy} onClick={() => fileRef.current?.click()}>PDF auswählen …</button>
                        <input ref={fileRef} type="file" accept="application/pdf" hidden onChange={importFile} />
                    </div>
                </div>
                <div className="players-import__way">
                    <h4>Von Hand anlegen</h4>
                    <p className="players-panel__hint">Für jedes Regelwerk (DSA, Vampire, Mass Effect …): freie Felder mit Werten oder Formeln, Vorlagen.</p>
                    <div className="players-import__controls">
                        <button type="button" disabled={status.busy} onClick={() => setManual(true)}>Charakter anlegen …</button>
                    </div>
                </div>
            </div>
            {status.busy && <p className="players-panel__hint">Lade…</p>}
            {status.message && (
                <p className={`players-panel__status${status.error ? ' players-panel__status--error' : ''}`}>{status.message}</p>
            )}
            {manual && (
                <CharacterSheetDialog onCancel={() => setManual(false)}
                    onSaved={(character) => { players.added(character); setManual(false); }} />
            )}
        </div>
    );
}
