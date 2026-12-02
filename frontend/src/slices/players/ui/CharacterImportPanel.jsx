import { useRef, useState } from 'react';

/** Import of a character (footer of the player list, opened with +): character sheet PDF of D&D Beyond, or link to a public D&D Beyond character. */
export default function CharacterImportPanel({ players }) {
    const [link, setLink] = useState('');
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
            <form className="players-import__row" onSubmit={importLink}>
                <input type="url" value={link} placeholder="https://www.dndbeyond.com/characters/…"
                       onChange={(event) => setLink(event.target.value)} aria-label="D&D-Beyond-Link" />
                <button type="submit" disabled={status.busy || !link.trim()}>Von D&D Beyond laden</button>
                <span className="players-import__or">oder</span>
                <button type="button" disabled={status.busy} onClick={() => fileRef.current?.click()}>PDF importieren</button>
                <input ref={fileRef} type="file" accept="application/pdf" hidden onChange={importFile} />
            </form>
            <p className="players-panel__hint">
                Der Link funktioniert nur für öffentliche Charaktere. Ein zweiter Import desselben Charakters aktualisiert ihn.
            </p>
            {status.busy && <p className="players-panel__hint">Lade…</p>}
            {status.message && (
                <p className={`players-panel__status${status.error ? ' players-panel__status--error' : ''}`}>{status.message}</p>
            )}
        </div>
    );
}
