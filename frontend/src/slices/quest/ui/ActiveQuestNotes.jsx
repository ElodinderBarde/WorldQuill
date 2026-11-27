import NotesEditor from '@/core/ui/notes/NotesEditor.jsx';
import { useActiveQuestNotes } from '../usecase/useQuestNotes.js';
import './ActiveQuestNotes.css';

/** Notes of the active quest (home page). */
export default function ActiveQuestNotes({ quest, onSaved }) {
    const notes = useActiveQuestNotes(quest, onSaved);

    if (!quest) return <div>Keine aktive Quest ausgewählt</div>;

    return (
        <NotesEditor
            value={notes.text}
            onChange={notes.setText}
            onSave={notes.save}
            className="quest-notes-panel"
            textareaClassName="quest-notes-textarea"
            buttonClassName=""
        />
    );
}
