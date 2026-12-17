import MarkdownView from '@/core/ui/markdown/MarkdownView.jsx';
import MarkdownEditor from '@/core/ui/markdown/MarkdownEditor.jsx';
import { useGuidePage } from '../usecase/useGuidePage.js';
import './Guide.css';
import Skeleton from '@/core/ui/skeleton/Skeleton.jsx';

/**
 * One page of the guide. Wiki links open guide pages (onWikiLink(title)). ADMIN (editable) changes the page,
 * creates a new page in the same folder or deletes the page; the change applies to all users.
 */
export default function GuidePagePanel({ pageId, editable, onWikiLink, onTreeChanged }) {
    const guidePage = useGuidePage(pageId, onTreeChanged);
    const { page, draft } = guidePage;

    if (draft) {
        return (
            <div className="note-editor guide-page">
                <div className="guide-page__fields">
                    <label>
                        Ordner (mit «/» getrennt)
                        <input value={draft.folderPath} onChange={(event) => guidePage.changeDraft({ folderPath: event.target.value })} />
                    </label>
                    <label>
                        Titel
                        <input value={draft.title} maxLength={200} onChange={(event) => guidePage.changeDraft({ title: event.target.value })} />
                    </label>
                </div>
                <div className="toolbar">
                    <button type="button" onClick={guidePage.save} disabled={!draft.title.trim()}>Speichern</button>
                    <button type="button" onClick={guidePage.cancel}>Abbrechen</button>
                </div>
                {guidePage.message && <p className="guide-page__error" role="alert">{guidePage.message}</p>}
                <MarkdownEditor value={draft.content} onChange={(content) => guidePage.changeDraft({ content })}
                                onWikiLink={onWikiLink} onSave={guidePage.save} />
            </div>
        );
    }

    return (
        <div className="note-editor guide-page">
            <header className="guide-page__header">
                <h2>{page?.title ?? 'Guide'}</h2>
                {page?.folderPath && <span className="guide-page__path">{page.folderPath}</span>}
                {editable && page && (
                    <span className="guide-page__actions">
                        <button type="button" onClick={guidePage.startEdit}>Bearbeiten</button>
                        <button type="button" onClick={guidePage.startNew}>Neue Seite</button>
                        <button type="button" onClick={guidePage.remove}>Löschen</button>
                    </span>
                )}
            </header>
            {guidePage.message && <p className="guide-page__error" role="alert">{guidePage.message}</p>}
            {page ? <MarkdownView value={page.content} onWikiLink={onWikiLink} /> : <Skeleton lines={6} />}
        </div>
    );
}
