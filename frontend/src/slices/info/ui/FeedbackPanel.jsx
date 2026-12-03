import {
    ALL_KINDS, ALL_PAGES, FEEDBACK_KIND, FEEDBACK_KIND_LABEL, FEEDBACK_ORDER, FEEDBACK_ORDER_LABEL, FEEDBACK_PAGE_LABEL,
    GENERAL_PAGE, MAX_FEEDBACK_LENGTH, NO_PAGE,
} from '../usecase/feedbackRules.js';
import { useFeedback } from '../usecase/useFeedback.js';
import FeedbackEntryItem from './FeedbackEntryItem.jsx';

const PAGE_OPTIONS = Object.entries(FEEDBACK_PAGE_LABEL)
    .map(([page, label]) => <option key={page} value={page}>{label}</option>);

function ListFilters({ feedback }) {
    const { view, changeView } = feedback;
    return (
        <div className="info-feedback__filters">
            <select value={view.kind} onChange={(event) => changeView('kind', event.target.value)} aria-label="Art anzeigen">
                <option value={ALL_KINDS}>Alle Arten</option>
                {Object.values(FEEDBACK_KIND).map((kind) => <option key={kind} value={kind}>{FEEDBACK_KIND_LABEL[kind]}</option>)}
            </select>
            <select value={view.page} onChange={(event) => changeView('page', event.target.value)} aria-label="Seite anzeigen">
                <option value={ALL_PAGES}>Alle Seiten</option>
                <option value={GENERAL_PAGE}>Allgemein</option>
                {PAGE_OPTIONS}
            </select>
            <select value={view.order} onChange={(event) => changeView('order', event.target.value)} aria-label="Reihenfolge">
                {Object.values(FEEDBACK_ORDER).map((order) => <option key={order} value={order}>{FEEDBACK_ORDER_LABEL[order]}</option>)}
            </select>
            <label>
                <input type="checkbox" checked={view.hideSeen} onChange={(event) => changeView('hideSeen', event.target.checked)} />
                Gesehene ausblenden
            </label>
        </div>
    );
}

function FeedbackForm({ feedback }) {
    const { draft } = feedback;
    return (
        <form className="info-form" onSubmit={(event) => { event.preventDefault(); feedback.send(); }}>
            <div className="info-form__row">
                {Object.values(FEEDBACK_KIND).map((kind) => (
                    <label key={kind}>
                        <input type="radio" name="feedback-kind" checked={draft.kind === kind}
                            onChange={() => feedback.change('kind', kind)} />
                        {FEEDBACK_KIND_LABEL[kind]}
                    </label>
                ))}
                <select value={draft.page} onChange={(event) => feedback.change('page', event.target.value)}
                    aria-label="Betroffene Seite">
                    <option value={NO_PAGE}>Seite: allgemein</option>
                    {PAGE_OPTIONS}
                </select>
            </div>
            <textarea value={draft.text} onChange={(event) => feedback.change('text', event.target.value)} rows={3}
                maxLength={MAX_FEEDBACK_LENGTH} placeholder="Was fehlt oder funktioniert nicht?" aria-label="Text" />
            <div className="info-form__buttons">
                <span className="info-panel__muted">{draft.text.length}/{MAX_FEEDBACK_LENGTH}</span>
                <button type="submit" disabled={!feedback.canSend}>Senden</button>
            </div>
        </form>
    );
}

/** Suggestions and bug reports of all users. Every logged-in user sees every entry. */
export default function FeedbackPanel() {
    const feedback = useFeedback();
    const { status } = feedback;

    return (
        <section className="info-panel">
            <header className="info-panel__header">
                <h3>Vorschläge und Fehler</h3>
            </header>
            <p className="info-panel__muted">Alle Benutzer sehen die Einträge mit Benutzername. Schreibe keine persönlichen Daten.</p>
            <FeedbackForm feedback={feedback} />
            {status.error && <p className="info-panel__error">{status.error}</p>}
            <ListFilters feedback={feedback} />
            {!feedback.loading && feedback.entries.length === 0 && <p className="info-panel__muted">Keine Einträge.</p>}
            <ul className="info-feedback">
                {feedback.entries.map((entry) => (
                    <FeedbackEntryItem key={entry.id} entry={entry} feedback={feedback} disabled={status.busy} />
                ))}
            </ul>
        </section>
    );
}
