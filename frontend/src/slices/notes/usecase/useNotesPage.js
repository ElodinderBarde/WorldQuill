import { useCallback, useState } from 'react';
import { getNote, getNoteByTitle } from '../framework/api/notesGateway.js';

/** Selected folder and note of the notes page. */
export function useNotesPage() {
    const [selectedNoteId, setSelectedNoteId] = useState(null);
    const [selectedNote, setSelectedNote] = useState(null);

    const loadNote = useCallback(async (noteId) => {
        if (!noteId) return;
        setSelectedNote(await getNote(noteId));
    }, []);

    const selectNote = useCallback((noteId) => {
        setSelectedNoteId(noteId);
        loadNote(noteId).catch((err) => console.error(err));
    }, [loadNote]);

    // A new folder clears the note selection.
    const selectFolder = useCallback(() => {
        setSelectedNoteId(null);
        setSelectedNote(null);
    }, []);

    const openWikiLink = useCallback(async (title) => {
        try {
            setSelectedNote(await getNoteByTitle(title));
        } catch {
            alert(`Note "${title}" nicht gefunden`);
        }
    }, []);

    const refreshNote = useCallback(() => {
        loadNote(selectedNote?.id).catch((err) => console.error(err));
    }, [loadNote, selectedNote]);

    return { selectedNoteId, selectedNote, selectNote, selectFolder, openWikiLink, refreshNote };
}
