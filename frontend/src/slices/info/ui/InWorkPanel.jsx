import MarkdownView from '@/core/ui/markdown/MarkdownView.jsx';
import { INFO_TEXT_KEY } from '../framework/api/infoGateway.js';
import { useInfoText } from '../usecase/useInfoText.js';

/** Segment "In Arbeit": Markdown text of the operator. Only ADMIN sees "Bearbeiten". */
export default function InWorkPanel() {
    const info = useInfoText(INFO_TEXT_KEY.IN_WORK);
    const { text } = info;

    return (
        <section className="info-panel">
            <header className="info-panel__header">
                <h3>In Arbeit</h3>
                {text.editable && !info.editing && <button type="button" onClick={info.startEdit}>Bearbeiten</button>}
            </header>
            {info.editing ? (
                <form className="info-form" onSubmit={(event) => { event.preventDefault(); info.save(); }}>
                    <textarea value={info.draft} onChange={(event) => info.setDraft(event.target.value)} rows={12} autoFocus
                        aria-label="Text In Arbeit (Markdown)" />
                    {info.error && <p className="info-panel__error">{info.error}</p>}
                    <div className="info-form__buttons">
                        <button type="button" onClick={info.cancelEdit}>Abbrechen</button>
                        <button type="submit">Speichern</button>
                    </div>
                </form>
            ) : (
                <>
                    {text.content
                        ? <MarkdownView value={text.content} />
                        : <p className="info-panel__muted">{info.loading ? 'Lädt …' : 'Zurzeit ist nichts eingetragen.'}</p>}
                    {text.updatedAt && (
                        <p className="info-panel__muted">Stand: {new Date(text.updatedAt).toLocaleString('de-CH')}</p>
                    )}
                </>
            )}
        </section>
    );
}
