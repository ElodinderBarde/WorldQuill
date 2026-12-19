import { useState } from 'react';
import Modal from '@/core/ui/modal/Modal.jsx';
import { CLOSE_ON } from '@/core/ui/modal/closeOn.js';
import { MODULE_DEFAULT_ORIGINS, MODULE_MANIFEST_URL } from '../usecase/foundryModule.js';
import './Foundry.css';

function CopyValue({ value }) {
    const [copied, setCopied] = useState(false);
    const copy = () => navigator.clipboard?.writeText(value).then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
    });
    return (
        <span className="foundry-guide__copy">
            <code>{value}</code>
            <button type="button" onClick={copy}>{copied ? 'Kopiert' : 'Kopieren'}</button>
        </span>
    );
}

/**
 * Step by step guide for the Foundry module "RealmQuill Bridge". Without the module RealmQuill shows no Foundry.
 * onRetry: connect again after the installation.
 */
export function FoundryInstallSteps({ onRetry }) {
    const origin = window.location.origin;
    const originKnown = MODULE_DEFAULT_ORIGINS.includes(origin);
    return (
        <div className="foundry-guide">
            <p>
                RealmQuill zeigt und steuert Foundry nur mit der Erweiterung «RealmQuill Bridge». Die Installation dauert
                etwa zwei Minuten und ist nur einmal nötig.
            </p>
            <ol className="foundry-guide__steps">
                <li>
                    <strong>Foundry öffnen.</strong> Foundry starten und den Startbildschirm (Setup) öffnen. Läuft eine Welt,
                    zuerst «Return to Setup» wählen.
                </li>
                <li>
                    <strong>Erweiterungen öffnen.</strong> Den Reiter «Add-on Modules» wählen, dann unten «Install Module».
                </li>
                <li>
                    <strong>Adresse einfügen.</strong> Ganz unten im Feld «Manifest URL» diese Adresse einfügen und «Install» wählen:
                    <CopyValue value={MODULE_MANIFEST_URL} />
                </li>
                <li>
                    <strong>Welt starten.</strong> Den Reiter «Game Worlds» wählen, die Welt starten und sich als
                    Spielleiter (Gamemaster) anmelden.
                </li>
                <li>
                    <strong>Erweiterung einschalten.</strong> Rechts in der Seitenleiste das Zahnrad (Game Settings) wählen,
                    dann «Manage Modules». Bei «RealmQuill Bridge» das Häkchen setzen und «Save Module Settings» wählen.
                    Foundry lädt neu.
                </li>
                <li>
                    <strong>Adresse von RealmQuill prüfen.</strong>{' '}
                    {originKnown
                        ? <>Diese RealmQuill-Adresse ist schon erlaubt. Nichts zu tun.</>
                        : <>Zahnrad &gt; «Configure Settings» &gt; «RealmQuill Bridge». Im Feld «Erlaubte RealmQuill-Adressen»
                            diese Adresse ergänzen (mit Komma getrennt) und speichern: <CopyValue value={origin} /></>}
                </li>
                <li>
                    <strong>Verbinden.</strong> Hier «Erneut verbinden» wählen und sich in Foundry als Spielleiter anmelden.
                </li>
            </ol>
            <p className="foundry-settings__hint">
                Nur der Spielleiter kann RealmQuill mit Foundry verbinden. Ohne Internetzugang auf dem Foundry-Server:
                die Datei <a href={MODULE_MANIFEST_URL.replace('module.json', 'realmquill-bridge.zip')}>realmquill-bridge.zip</a> herunterladen
                und nach <code>Data/modules/realmquill-bridge/</code> entpacken.
            </p>
            {onRetry && <button type="button" onClick={onRetry}>Erneut verbinden</button>}
        </div>
    );
}

/** The guide as dialog; shows when the module did not answer. */
export default function FoundryInstallGuide({ onClose, onRetry }) {
    return (
        <Modal onClose={onClose} closeOn={CLOSE_ON.OVERLAY} contentClassName="foundry-guide-modal" showCloseButton>
            <h2>Erweiterung für Foundry installieren</h2>
            <FoundryInstallSteps onRetry={() => { onClose(); onRetry(); }} />
        </Modal>
    );
}
