import { ALL_KINDS, FEEDBACK_KIND, FEEDBACK_KIND_LABEL, MAX_FEEDBACK_LENGTH } from '../usecase/feedbackRules.js';
import { useFeedback } from '../usecase/useFeedback.js';

function FeedbackEntry({ entry, onRemove, disabled }) {
    return (
        <li className={`info-feedback__entry info-feedback__entry--${entry.kind.toLowerCase()}`}>
            <div className="info-feedback__meta">
                <span className="info-feedback__kind">{FEEDBACK_KIND_LABEL[entry.kind] ?? entry.kind}</span>
                <span>{entry.authorName}</span>
                <time dateTime={entry.createdAt}>{new Date(entry.createdAt).toLocaleString('de-CH')}</time>
                {entry.mayDelete && (
                    <button type="button" className="info-feedback__remove" onClick={() => onRemove(entry)} disabled={disabled}
                        title="Eintrag löschen" aria-label="Eintrag löschen">✕</button>
                )}
            </div>
            <p className="info-feedback__text">{entry.text}</p>
        </li>
    );
}

/** Suggestions and bug reports of all users. Every logged-in user sees every entry. */
export default function FeedbackPanel() {
    const feedback = useFeedback();
    const { draft, status } = feedback;

    return (
        <section className="info-panel">
            <header className="info-panel__header">
                <h3>Vorschläge und Fehler</h3>
                <select value={feedback.shownKind} onChange={(event) => feedback.setShownKind(event.target.value)}
                    aria-label="Art anzeigen">
                    <option value={ALL_KINDS}>Alle</option>
                    {Object.values(FEEDBACK_KIND).map((kind) => <option key={kind} value={kind}>{FEEDBACK_KIND_LABEL[kind]}</option>)}
                </select>
            </header>
            <p className="info-panel__muted">Alle Benutzer sehen die Einträge mit Benutzername. Schreibe keine persönlichen Daten.</p>
            <form className="info-form" onSubmit={(event) => { event.preventDefault(); feedback.send(); }}>
                <div className="info-form__row">
                    {Object.values(FEEDBACK_KIND).map((kind) => (
                        <label key={kind}>
                            <input type="radio" name="feedback-kind" checked={draft.kind === kind}
                                onChange={() => feedback.change('kind', kind)} />
                            {FEEDBACK_KIND_LABEL[kind]}
                        </label>
                    ))}
                </div>
                <textarea value={draft.text} onChange={(event) => feedback.change('text', event.target.value)} rows={3}
                    maxLength={MAX_FEEDBACK_LENGTH} placeholder="Was fehlt oder funktioniert nicht?" aria-label="Text" />
                <div className="info-form__buttons">
                    <span className="info-panel__muted">{draft.text.length}/{MAX_FEEDBACK_LENGTH}</span>
                    <button type="submit" disabled={!feedback.canSend}>Senden</button>
                </div>
            </form>
            {status.error && <p className="info-panel__error">{status.error}</p>}
            {!feedback.loading && feedback.entries.length === 0 && <p className="info-panel__muted">Noch keine Einträge.</p>}
            <ul className="info-feedback">
                {feedback.entries.map((entry) => (
                    <FeedbackEntry key={entry.id} entry={entry} onRemove={feedback.remove} disabled={status.busy} />
                ))}
            </ul>
        </section>
    );
}
