import { useState } from 'react';
import SettingsFrame from '@/core/ui/settings/SettingsFrame.jsx';
import { BRIDGE_STATUS } from '../adapter/relayFoundryBridge.js';
import { createPairingCode, unlinkFoundry } from '../framework/api/foundryGateway.js';
import { COMMAND } from '../usecase/foundryProtocol.js';
import { useFoundry } from '../usecase/foundryContext.js';
import { setFoundrySettings } from '../usecase/foundrySettings.js';
import FoundryInstallSteps from './FoundryInstallGuide.jsx';
import './Foundry.css';

const STATUS_TEXT = {
    [BRIDGE_STATUS.OFF]: 'Aus',
    [BRIDGE_STATUS.UNLINKED]: 'Nicht gekoppelt',
    [BRIDGE_STATUS.OFFLINE]: 'Gekoppelt, Foundry ist nicht verbunden. Foundry öffnen und als Spielleiter anmelden.',
    [BRIDGE_STATUS.CONNECTED]: 'Verbunden',
};

function infoText(info) {
    if (!info?.linked) return '';
    const parts = [info.world && `Welt ${info.world}`, info.foundryVersion && `Foundry ${info.foundryVersion}`,
        info.moduleVersion && `Erweiterung ${info.moduleVersion}`, info.user && `angemeldet: ${info.user}`].filter(Boolean);
    return parts.length > 0 ? ` (${parts.join(', ')})` : '';
}

/** Settings tab "Foundry VTT": switch, coupling with a code, address for the window, state of the connection. */
export default function FoundrySettingsPanel({ onClose }) {
    const foundry = useFoundry();
    const [pairing, setPairing] = useState(null);
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState(null);
    if (!foundry) return null;
    const { settings, status, info } = foundry;
    const linked = status === BRIDGE_STATUS.OFFLINE || status === BRIDGE_STATUS.CONNECTED;

    const run = async (action) => {
        setBusy(true);
        setMessage(null);
        try {
            await action();
        } catch (error) {
            setMessage(error.message ?? 'Fehler');
        } finally {
            setBusy(false);
        }
    };
    const createCode = () => run(async () => setPairing(await createPairingCode()));
    const unlink = () => run(async () => {
        await unlinkFoundry();
        setPairing(null);
        await foundry.refresh();
    });
    const ping = () => run(async () => setMessage(`Antwort von Foundry: ${await foundry.send(COMMAND.PING)}`));

    return (
        <SettingsFrame onClose={onClose} className="foundry-settings">
            <h2>Foundry VTT</h2>
            <p>
                RealmQuill steuert Foundry über den RealmQuill-Server: Karten als Szene senden, Tokens der Party setzen,
                Spieleransicht. Foundry läuft in einem eigenen Fenster und darf auf jedem Server laufen.
            </p>
            <label className="foundry-settings__switch">
                <input type="checkbox" checked={settings.enabled} onChange={(event) => setFoundrySettings({ enabled: event.target.checked })} />
                Foundry-Verbindung verwenden
            </label>
            {settings.enabled && (
                <div className="foundry-settings__form">
                    <p className="foundry-settings__status" role="status">Status: {STATUS_TEXT[status]}{infoText(info)}</p>
                    {linked && (
                        <div className="foundry-settings__buttons">
                            {status === BRIDGE_STATUS.CONNECTED && <button type="button" onClick={ping} disabled={busy}>Verbindung testen</button>}
                            <button type="button" onClick={unlink} disabled={busy}>Kopplung aufheben</button>
                        </div>
                    )}
                    {status === BRIDGE_STATUS.UNLINKED && <FoundryInstallSteps pairing={pairing} onCreateCode={createCode} busy={busy} />}
                    <label>
                        Adresse von Foundry (optional; leer = Adresse, die die Erweiterung meldet)
                        <input type="url" value={settings.url} placeholder={info?.foundryUrl ?? 'http://localhost:30000'}
                               onChange={(event) => setFoundrySettings({ url: event.target.value })} />
                    </label>
                    {message && <p className="foundry-settings__status" role="alert">{message}</p>}
                </div>
            )}
        </SettingsFrame>
    );
}
