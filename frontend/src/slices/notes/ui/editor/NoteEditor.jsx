import { useNoteEditor } from '../../usecase/useNoteEditor.js';
import MarkdownEditor from '@/core/ui/markdown/MarkdownEditor.jsx';

export default function NoteEditor({ note, refreshNotes, openWikiLink }) {
    const editor = useNoteEditor(note, refreshNotes);

    if (!note) return <div className="note-editor empty">Select a note to start editing.</div>;

    return (
        <div className="note-editor">
            <input
                className="note-title-input"
                value={editor.title}
                onChange={(event) => editor.setTitle(event.target.value)}
                disabled={!editor.isEditMode}
            />

            <div className="toolbar">
                <button type="button" onClick={editor.toggleMode}>{editor.isEditMode ? 'Read-Mode' : 'Edit-Mode'}</button>
                <button type="button" className="btn-save" onClick={editor.save} disabled={!editor.isEditMode}>Save</button>
            </div>

            <MarkdownEditor
                value={editor.content}
                onChange={editor.setContent}
                readOnly={!editor.isEditMode}
                onWikiLink={openWikiLink}
                onSave={editor.save}
            />
        </div>
    );
}
