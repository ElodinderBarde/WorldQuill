import MarkdownView from '@/core/ui/markdown/MarkdownView.jsx';
import { toggleTaskAt } from '@/core/ui/markdown/markdownTasks.js';
import { useInfoText } from '../usecase/useInfoText.js';
import TodoLineForm from './TodoLineForm.jsx';
import Skeleton from '@/core/ui/skeleton/Skeleton.jsx';

/**
 * Markdown text of the operator (for example "In Arbeit", "Patchnotes"). Only ADMIN sees "Bearbeiten".
 * removable: without a saved text the users do not see the segment; ADMIN sees "Anlegen" and removes the text with
 * "Entfernen". ADMIN ticks the checkboxes of a checklist directly. latestFirst: only the first section of the text
 * starts open (patch notes: the newest version open, the older ones folded). todoForm: ADMIN adds task lines with a
 * form (kind and page) instead of editing the whole text.
 */
export default function InfoTextPanel({
    textKey, title, emptyText = 'Zurzeit ist nichts eingetragen.', removable = false, latestFirst = false, todoForm = false,
}) {
    const info = useInfoText(textKey);
    const { text } = info;
    const exists = text.updatedAt != null;
    if (removable && !exists && !text.editable) return null;

    const remove = () => {
        if (window.confirm(`${title} entfernen? Die Benutzer sehen den Abschnitt danach nicht mehr.`)) info.remove();
    };

    return (
        <section className="info-panel">
            <header className="info-panel__header">
                <h3>{title}</h3>
                {text.editable && !info.editing && (
                    <span className="info-panel__actions">
                        <button type="button" onClick={info.startEdit}>{removable && !exists ? 'Anlegen' : 'Bearbeiten'}</button>
                        {removable && exists && <button type="button" onClick={remove}>Entfernen</button>}
                    </span>
                )}
            </header>
            {info.editing ? (
                <form className="info-form" onSubmit={(event) => { event.preventDefault(); info.save(); }}>
                    <textarea value={info.draft} onChange={(event) => info.setDraft(event.target.value)} rows={12} autoFocus
                        aria-label={`Text ${title} (Markdown)`} />
                    {info.error && <p className="info-panel__error">{info.error}</p>}
                    <div className="info-form__buttons">
                        <button type="button" onClick={info.cancelEdit}>Abbrechen</button>
                        <button type="submit">Speichern</button>
                    </div>
                </form>
            ) : (
                <>
                    {todoForm && text.editable && <TodoLineForm content={text.content} onSave={info.saveContent} />}
                    {text.content
                        ? <MarkdownView value={text.content} openFirstSectionOnly={latestFirst}
                                        onToggleTask={text.editable ? (line) => info.saveContent(toggleTaskAt(text.content, line)) : undefined} />
                        : info.loading
                            ? <Skeleton lines={4} />
                            : <p className="info-panel__muted">{removable && !exists ? 'Nicht angezeigt (nur ADMIN sieht diesen Hinweis).' : emptyText}</p>}
                    {info.error && <p className="info-panel__error">{info.error}</p>}
                    {text.updatedAt && (
                        <p className="info-panel__muted">Stand: {new Date(text.updatedAt).toLocaleString('de-CH')}</p>
                    )}
                </>
            )}
        </section>
    );
}
