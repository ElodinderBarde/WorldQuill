import { useState } from 'react';
import MarkdownView from '@/core/ui/markdown/MarkdownView.jsx';
import Skeleton from '@/core/ui/skeleton/Skeleton.jsx';
import { INFO_TEXT_KEY } from '../framework/api/infoGateway.js';
import { useInfoText } from '../usecase/useInfoText.js';
import './Info.css';
import { splitPatchNotes, withNewVersion, withVersionReplaced, withoutVersion } from '../usecase/patchNotes.js';

const NOTE_ROWS = 6;
const today = () => new Date().toISOString().slice(0, 10);

/** ADMIN: one new update (version, date, text); it stands first. */
function NewUpdateForm({ onAdd }) {
    const [version, setVersion] = useState('');
    const [date, setDate] = useState(today);
    const [text, setText] = useState('');
    const submit = async (event) => {
        event.preventDefault();
        if (await onAdd({ version, date, text })) {
            setVersion('');
            setText('');
        }
    };
    return (
        <form className="patch-note patch-note--new" onSubmit={submit}>
            <h4>Neues Update</h4>
            <div className="patch-note__fields">
                <input value={version} onChange={(event) => setVersion(event.target.value)} placeholder="Version, z. B. 1.4" aria-label="Version" maxLength={40} />
                <input type="date" value={date} onChange={(event) => setDate(event.target.value)} aria-label="Datum" />
            </div>
            <textarea value={text} onChange={(event) => setText(event.target.value)} rows={NOTE_ROWS} required
                      placeholder="- Neu: …&#10;- Behoben: …" aria-label="Änderungen (Markdown)" />
            <div className="info-form__buttons"><button type="submit" disabled={!text.trim()}>Update eintragen</button></div>
        </form>
    );
}

/** One version as an own element; ADMIN edits or deletes only this version. */
function PatchNoteCard({ content, editable, onSave, onDelete }) {
    const [draft, setDraft] = useState(null);
    if (draft !== null) {
        return (
            <form className="patch-note" onSubmit={async (event) => { event.preventDefault(); if (await onSave(draft)) setDraft(null); }}>
                <textarea value={draft} onChange={(event) => setDraft(event.target.value)} rows={NOTE_ROWS} autoFocus aria-label="Update (Markdown)" />
                <div className="info-form__buttons">
                    <button type="button" onClick={() => setDraft(null)}>Abbrechen</button>
                    <button type="submit">Speichern</button>
                </div>
            </form>
        );
    }
    return (
        <article className="patch-note">
            <MarkdownView value={content} />
            {editable && (
                <div className="patch-note__actions">
                    <button type="button" onClick={() => setDraft(content)}>Bearbeiten</button>
                    <button type="button" onClick={() => { if (window.confirm('Dieses Update löschen?')) onDelete(); }}>Löschen</button>
                </div>
            )}
        </article>
    );
}

/**
 * Patch notes as single updates: one element per version (newest first) and, for ADMIN, a form for a new update.
 * Storage stays one Markdown text (info text PATCH_NOTES); patchNotes.js splits and joins it.
 */
export default function PatchNotesPanel({ title = 'Patchnotes' }) {
    const info = useInfoText(INFO_TEXT_KEY.PATCH_NOTES);
    const { text } = info;
    const exists = text.updatedAt != null;
    if (!exists && !text.editable && !info.loading) return null;
    const notes = splitPatchNotes(text.content);
    const store = (content) => info.saveContent(content);

    const remove = () => {
        if (window.confirm(`${title} entfernen? Die Benutzer sehen den Abschnitt danach nicht mehr.`)) info.remove();
    };

    return (
        <section className="info-panel patch-notes">
            <header className="info-panel__header">
                <h3>{title}</h3>
                {text.editable && exists && <span className="info-panel__actions"><button type="button" onClick={remove}>Entfernen</button></span>}
            </header>
            {text.editable && <NewUpdateForm onAdd={(entry) => store(withNewVersion(text.content, entry))} />}
            {info.loading && !exists && <Skeleton lines={4} />}
            {notes.intro && <article className="patch-note"><MarkdownView value={notes.intro} /></article>}
            {notes.versions.map((content, index) => (
                <PatchNoteCard key={`${index}-${content.length}`} content={content} editable={text.editable}
                               onSave={(changed) => store(withVersionReplaced(text.content, index, changed))}
                               onDelete={() => store(withoutVersion(text.content, index))} />
            ))}
            {!info.loading && notes.versions.length === 0 && !notes.intro && <p className="info-panel__muted">Noch keine Updates.</p>}
            {info.error && <p className="info-panel__error">{info.error}</p>}
        </section>
    );
}
