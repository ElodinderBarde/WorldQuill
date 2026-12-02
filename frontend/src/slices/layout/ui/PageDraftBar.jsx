import { usePageDraft } from '../usecase/usePageDraft.js';
import './GridLayout.css';

/** TEMPORARY: bar of the layout draft below the navigation (see usecase/layoutDraft.js). */
export default function PageDraftBar() {
    const draft = usePageDraft();
    if (!draft.active && !draft.message) return null;

    return (
        <div className="grid-layout-toolbar page-draft-bar" role="region" aria-label="Layout-Entwurf">
            {draft.active && (
                <>
                    <span className="grid-layout-toolbar__hint">Entwurf: Panels ziehen und in der Grösse ändern, dann als JSON speichern.</span>
                    <button type="button" onClick={draft.discard}>Verwerfen</button>
                    <button type="button" onClick={draft.save}>Als JSON speichern</button>
                    <button type="button" onClick={draft.stop}>Beenden</button>
                </>
            )}
            {draft.message && (
                <span className="grid-layout-toolbar__hint">
                    {draft.message}
                    {!draft.active && <button type="button" onClick={draft.clearMessage} aria-label="Hinweis schliessen">✕</button>}
                </span>
            )}
        </div>
    );
}
