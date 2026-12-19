import { BRIDGE_STATUS } from '../adapter/postMessageFoundryBridge.js';
import { FOUNDRY_VIEW, useFoundry } from '../usecase/foundryContext.js';
import './Foundry.css';

const VISIBLE = new Set([BRIDGE_STATUS.EMBEDDED, BRIDGE_STATUS.CONNECTED]);

/** Switch between RealmQuill and Foundry in the navbar. Visible only with an open connection. */
export default function FoundryNavButton() {
    const foundry = useFoundry();
    if (!foundry?.settings.enabled || !VISIBLE.has(foundry.status)) return null;
    const onFoundry = foundry.view === FOUNDRY_VIEW.FOUNDRY;
    const viewOnly = foundry.status === BRIDGE_STATUS.EMBEDDED;
    return (
        <button type="button" className={onFoundry ? 'foundry-nav-button is-active' : 'foundry-nav-button'}
                aria-pressed={onFoundry} onClick={foundry.toggleView}
                title={viewOnly ? 'Foundry ohne RealmQuill-Modul: nur Anzeige, keine Steuerung' : 'Zwischen RealmQuill und Foundry wechseln'}>
            {onFoundry ? '◀ RealmQuill' : 'Foundry VTT ▶'}
            {viewOnly && <span className="foundry-nav-button__hint" aria-hidden="true"> (nur Anzeige)</span>}
        </button>
    );
}
