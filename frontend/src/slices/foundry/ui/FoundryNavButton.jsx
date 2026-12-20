import { BRIDGE_STATUS } from '../adapter/relayFoundryBridge.js';
import { useFoundry } from '../usecase/foundryContext.js';
import './Foundry.css';

const VISIBLE = new Set([BRIDGE_STATUS.OFFLINE, BRIDGE_STATUS.CONNECTED]);

/**
 * Opens Foundry in its own window, or brings it to the front. Visible with a coupling; while Foundry is not connected,
 * a spinner turns in the button.
 */
export default function FoundryNavButton() {
    const foundry = useFoundry();
    if (!foundry?.settings.enabled || !VISIBLE.has(foundry.status)) return null;
    const waiting = foundry.status === BRIDGE_STATUS.OFFLINE;
    const hasUrl = foundry.foundryUrl !== '';
    const title = !hasUrl ? 'Adresse von Foundry in Einstellungen > Foundry VTT eintragen'
        : waiting ? 'Foundry öffnen und als Spielleiter anmelden: dann verbindet sich Foundry' : 'Foundry-Fenster öffnen';
    return (
        <button type="button" className="foundry-nav-button" aria-busy={waiting} disabled={!hasUrl}
                onClick={foundry.openFoundry} title={title}>
            {waiting && <span className="foundry-nav-button__spinner" aria-hidden="true" />}
            Foundry VTT ↗
        </button>
    );
}
