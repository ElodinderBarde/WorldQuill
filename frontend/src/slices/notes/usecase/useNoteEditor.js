import { useEffect, useState } from 'react';
import { updateNote } from '../framework/api/notesGateway.js';

/** Title, content and mode of the note editor. A new note starts in read mode. */
export function useNoteEditor(note, onSaved) {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [isEditMode, setIsEditMode] = useState(true);

    useEffect(() => {
        if (!note) return;
        setTitle(note.title || '');
        setContent(note.content || '');
        setIsEditMode(false);
    }, [note]);

    const save = async () => {
        try {
            await updateNote(note.id, title, content);
            onSaved();
            setIsEditMode(false);
        } catch (err) {
            console.error(err);
        }
    };

    return {
        title,
        setTitle,
        content,
        setContent,
        isEditMode,
        toggleMode: () => setIsEditMode((current) => !current),
        save,
    };
}
