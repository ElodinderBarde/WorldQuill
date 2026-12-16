import { useState } from 'react';
import { defaultSymbolName } from '../adapter/ownMapSymbols.js';

const MAX_NAME_LENGTH = 60;
const ACCEPTED = 'image/png,image/webp,image/svg+xml,.svg';
const FAILED_MESSAGE = 'Aktion fehlgeschlagen.';

/**
 * Upload, rename and delete of the own map symbols (only the user sees them). An SVG becomes a PNG in the browser.
 * ownSymbols: useOwnMapSymbols().
 */
export default function OwnSymbolManager({ ownSymbols }) {
    const [message, setMessage] = useState(null);
    const [busy, setBusy] = useState(false);

    const run = async (action) => {
        setBusy(true);
        setMessage(null);
        try {
            await action();
        } catch (err) {
            setMessage(err?.message || FAILED_MESSAGE);
        } finally {
            setBusy(false);
        }
    };

    const upload = (files) => run(async () => {
        for (const file of Array.from(files ?? [])) {
            const name = window.prompt('Name des Symbols', defaultSymbolName(file.name, MAX_NAME_LENGTH));
            if (name?.trim()) await ownSymbols.upload(file, name.trim());
        }
    });

    const rename = (symbol) => {
        const name = window.prompt('Neuer Name', symbol.name);
        if (name?.trim() && name.trim() !== symbol.name) run(() => ownSymbols.rename(symbol, name.trim()));
    };

    const remove = (symbol) => {
        if (window.confirm(`Symbol «${symbol.name}» löschen? Marker mit diesem Symbol zeigen danach eine Stecknadel.`)) {
            run(() => ownSymbols.remove(symbol));
        }
    };

    return (
        <details className="map-flag-group own-symbol-manager">
            <summary>Eigene Symbole verwalten</summary>
            <label className="own-symbol-manager__upload">
                Hochladen (PNG, WebP oder SVG, höchstens 1 MB)
                <input type="file" accept={ACCEPTED} multiple disabled={busy}
                       onChange={(event) => { upload(event.target.files); event.target.value = ''; }} />
            </label>
            {message && <p className="own-symbol-manager__error" role="alert">{message}</p>}
            <ul className="own-symbol-manager__list">
                {ownSymbols.symbols.map((symbol) => (
                    <li key={symbol.id}>
                        {symbol.src ? <img src={symbol.src} alt="" /> : <span className="own-symbol-manager__loading" />}
                        <span>{symbol.name}</span>
                        <button type="button" disabled={busy} onClick={() => rename(symbol)}>Umbenennen</button>
                        <button type="button" disabled={busy} onClick={() => remove(symbol)}>Löschen</button>
                    </li>
                ))}
            </ul>
        </details>
    );
}
