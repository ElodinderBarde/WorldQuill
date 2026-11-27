import { useState } from 'react';
import MarkdownEditor from '@/core/ui/markdown/MarkdownEditor.jsx';
import { typeLabel } from '../adapter/worldTreeConverter.js';

export default function WorldNotePanel({ note, onWikiLink }) {
    const [isEditMode, setIsEditMode] = useState(false);
    const { selection } = note;

    if (!selection) {
        return <p>Wähle links einen Eintrag oder rechts eine Notiz. Links im Text: [[Titel]].</p>;
    }

    const kind = selection.entity ? typeLabel(selection.entity.type) : 'Notiz';

    return (
        <div className="world-note">
            <h2>{selection.title} <small>({kind})</small></h2>
            <div className="toolbar">
                <button type="button" onClick={() => setIsEditMode((current) => !current)}>
                    {isEditMode ? 'Lesen' : 'Bearbeiten'}
                </button>
                <button type="button" onClick={note.save} disabled={!note.isDirty}>Speichern</button>
                {note.message && <span className="world-message">{note.message}</span>}
            </div>
            {!selection.noteId && !isEditMode && <p>Noch keine Notiz. Mit "Bearbeiten" anlegen.</p>}
            <MarkdownEditor value={note.content} onChange={note.setContent} readOnly={!isEditMode} onWikiLink={onWikiLink} />
        </div>
    );
}
