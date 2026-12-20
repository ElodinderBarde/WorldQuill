import { useState } from 'react';
import { MODULE_MANIFEST_URL } from '../usecase/foundryModule.js';
import './Foundry.css';

const COPIED_MS = 2000;

function CopyValue({ value }) {
    const [copied, setCopied] = useState(false);
    const copy = () => navigator.clipboard?.writeText(value).then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), COPIED_MS);
    });
    return (
        <span className="foundry-guide__copy">
            <code>{value}</code>
            <button type="button" onClick={copy}>{copied ? 'Kopiert' : 'Kopieren'}</button>
        </span>
    );
}

/**
 * Step by step guide: install the module "RealmQuill Bridge" and couple it with a code.
 * pairing: { code, expiresAt } or null; onCreateCode: creates a new code.
 */
export default function FoundryInstallSteps({ pairing, onCreateCode, busy }) {
    return (
        <div className="foundry-guide">
            <p>
                RealmQuill steuert Foundry über die Erweiterung «RealmQuill Bridge». Die Einrichtung dauert etwa zwei Minuten
                und ist nur einmal nötig. Foundry darf danach auf jedem Server laufen, auch bei einem Anbieter.
            </p>
            <ol className="foundry-guide__steps">
                <li>
                    <strong>Erweiterung installieren.</strong> Im Startbildschirm von Foundry den Reiter «Add-on Modules» wählen,
                    dann «Install Module». Ganz unten bei «Manifest URL» diese Adresse einfügen und «Install» wählen:
                    <CopyValue value={MODULE_MANIFEST_URL} />
                </li>
                <li>
                    <strong>Welt starten.</strong> Die Welt starten und als Spielleiter (Gamemaster) anmelden.
                </li>
                <li>
                    <strong>Erweiterung einschalten.</strong> Rechts das Zahnrad (Game Settings) &gt; «Manage Modules».
                    Bei «RealmQuill Bridge» das Häkchen setzen und «Save Module Settings» wählen.
                </li>
                <li>
                    <strong>Code erzeugen.</strong>{' '}
                    {pairing
                        ? <>Ihr Code, gültig bis {new Date(pairing.expiresAt).toLocaleTimeString()}: <CopyValue value={pairing.code} /></>
                        : <button type="button" onClick={onCreateCode} disabled={busy}>Code erzeugen</button>}
                </li>
                <li>
                    <strong>Koppeln.</strong> In Foundry: rechts das Szenen-Verzeichnis (Symbol Landkarte) &gt; Knopf «Mit RealmQuill koppeln».
                    Den Code eingeben und «Koppeln» wählen. Die Adresse von RealmQuill ist schon eingetragen.
                </li>
            </ol>
            <p className="foundry-settings__hint">
                Nur der Spielleiter verbindet Foundry mit RealmQuill, und nur in dem Browser, in dem er gekoppelt hat.
                Ohne Internetzugang auf dem Foundry-Server: die Datei{' '}
                <a href={MODULE_MANIFEST_URL.replace('module.json', 'realmquill-bridge.zip')}>realmquill-bridge.zip</a> herunterladen
                und nach <code>Data/modules/realmquill-bridge/</code> entpacken.
            </p>
        </div>
    );
}
