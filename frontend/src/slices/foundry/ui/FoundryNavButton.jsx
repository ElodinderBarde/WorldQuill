import { BRIDGE_STATUS } from '../adapter/postMessageFoundryBridge.js';
import { FOUNDRY_VIEW, useFoundry } from '../usecase/foundryContext.js';
import './Foundry.css';

const VISIBLE = new Set([BRIDGE_STATUS.LOADING, BRIDGE_STATUS.CONNECTED]);

/**
 * Switch between RealmQuill and Foundry in the navbar. Visible from the start of the connection: while it is built,
 * a spinner turns in the button and the frame shows Foundry only for the login (the module runs only in the world).
 */
export default function FoundryNavButton() {
    const foundry = useFoundry();
    if (!foundry?.settings.enabled || !VISIBLE.has(foundry.status)) return null;
    const onFoundry = foundry.view === FOUNDRY_VIEW.FOUNDRY;
    const loading = foundry.status === BRIDGE_STATUS.LOADING;
    const title = loading ? 'Verbindung wird aufgebaut: in Foundry als Spielleiter anmelden' : 'Zwischen RealmQuill und Foundry wechseln';
    return (
        <button type="button" className={onFoundry ? 'foundry-nav-button is-active' : 'foundry-nav-button'}
                aria-pressed={onFoundry} aria-busy={loading} onClick={foundry.toggleView} title={title}>
            {loading && <span className="foundry-nav-button__spinner" aria-hidden="true" />}
            {onFoundry ? '◀ RealmQuill' : 'Foundry VTT ▶'}
        </button>
    );
}
