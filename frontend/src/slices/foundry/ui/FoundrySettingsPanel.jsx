import { useState } from 'react';
import SettingsFrame from '@/core/ui/settings/SettingsFrame.jsx';
import { BRIDGE_STATUS } from '../adapter/postMessageFoundryBridge.js';
import { COMMAND, mixedContentWarning } from '../usecase/foundryProtocol.js';
import { useFoundry } from '../usecase/foundryContext.js';
import { setFoundrySettings } from '../usecase/foundrySettings.js';
import './Foundry.css';

// Foundry installs and updates the module from this address (tools/foundry-module/build.mjs).
const MODULE_MANIFEST_URL = 'https://realmquill.com/downloads/foundry/module.json';

const STATUS_TEXT = {
    [BRIDGE_STATUS.OFF]: 'Nicht verbunden',
    [BRIDGE_STATUS.LOADING]: 'Verbinde …',
    [BRIDGE_STATUS.EMBEDDED]: 'Foundry geladen, RealmQuill-Modul antwortet nicht: nur Anzeige',
    [BRIDGE_STATUS.CONNECTED]: 'Verbunden mit dem RealmQuill-Modul',
};

/** Settings tab "Foundry VTT": switch, address, connect and disconnect, state of the connection. */
export default function FoundrySettingsPanel({ onClose }) {
    const foundry = useFoundry();
    const [error, setError] = useState(null);
    const [pingResult, setPingResult] = useState(null);
    if (!foundry) return null;
    const { settings, status, info } = foundry;
    const warning = settings.url ? mixedContentWarning(window.location.protocol, settings.url) : null;

    const connect = (event) => {
        event.preventDefault();
        const result = foundry.connect();
        setError(result.ok ? null : result.error);
    };
    const ping = () => foundry.send(COMMAND.PING)
        .then((value) => setPingResult(`Antwort: ${value}`))
        .catch((err) => setPingResult(err.message));

    return (
        <SettingsFrame onClose={onClose} className="foundry-settings">
            <h2>Foundry VTT <span className="foundry-settings__beta">Vorbereitung</span></h2>
            <p>RealmQuill zeigt Foundry im selben Fenster. Ein Knopf in der Navigationsleiste wechselt ohne Laden zwischen beiden.</p>
            <label className="foundry-settings__switch">
                <input type="checkbox" checked={settings.enabled} onChange={(event) => setFoundrySettings({ enabled: event.target.checked })} />
                Foundry-Verbindung verwenden
            </label>
            {settings.enabled && (
                <form className="foundry-settings__form" onSubmit={connect} data-unsaved-ignore>
                    <label>
                        Adresse des Foundry-Servers
                        <input type="url" value={settings.url} placeholder="http://localhost:30000"
                               onChange={(event) => setFoundrySettings({ url: event.target.value })} />
                    </label>
                    <div className="foundry-settings__buttons">
                        <button type="submit">{foundry.frameUrl ? 'Neu verbinden' : 'Verbinden'}</button>
                        {foundry.frameUrl && <button type="button" onClick={foundry.disconnect}>Trennen</button>}
                        {status === BRIDGE_STATUS.CONNECTED && <button type="button" onClick={ping}>Verbindung testen</button>}
                    </div>
                    <p className="foundry-settings__status" role="status">
                        Status: {STATUS_TEXT[status]}
                        {info && ` (Foundry ${info.foundryVersion ?? '?'}, Welt ${info.world ?? '?'}, Modul ${info.moduleVersion ?? '?'})`}
                    </p>
                    {pingResult && <p className="foundry-settings__status">{pingResult}</p>}
                    {error && <p className="foundry-settings__error" role="alert">{error}</p>}
                    {warning && <p className="foundry-settings__error" role="alert">{warning}</p>}
                    <p className="foundry-settings__hint">
                        Für die Steuerung braucht Foundry das Modul «RealmQuill Bridge». Ohne Modul zeigt RealmQuill Foundry nur an.
                        Installation in Foundry: «Install Module» mit der Manifest-URL <code>{MODULE_MANIFEST_URL}</code>.
                    </p>
                    <p className="foundry-settings__hint">
                        Foundry 12 verbietet das Einbetten in fremde Fenster (X-Frame-Options). Bleibt die Ansicht leer oder meldet der
                        Browser «Verbindung abgelehnt», dann Foundry über den Proxy öffnen: <code>node tools/foundry-module/frame-proxy.mjs</code> starten
                        und hier <code>http://localhost:30001</code> eintragen.
                    </p>
                </form>
            )}
        </SettingsFrame>
    );
}
