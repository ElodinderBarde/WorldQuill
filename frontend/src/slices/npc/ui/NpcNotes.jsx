import NotesEditor from '@/core/ui/notes/NotesEditor.jsx';
import { useNpcNotes } from '../usecase/useNpcNotes.js';

export default function NpcNotes({ npc, className }) {
    const notes = useNpcNotes(npc);

    return (
        <NotesEditor
            value={notes.text}
            onChange={notes.setText}
            onSave={notes.save}
            className={`notes-container ${className || ''}`}
            textareaClassName="notes-textarea"
        />
    );
}
