import { useCallback, useState } from 'react';
import { getNote, getNoteByTitle } from '../framework/api/notesGateway.js';

/**
 * Selected folder and note of the notes page; or a selected operator text (fixed entry, only ADMIN); or a selected
 * page of the guide (guidePage: { id, folderPath, title }).
 */
export function useNotesPage() {
    const [selectedNoteId, setSelectedNoteId] = useState(null);
    const [selectedNote, setSelectedNote] = useState(null);
    const [operatorTextKey, setOperatorTextKey] = useState(null);
    const [guidePage, setGuidePage] = useState(null);

    const loadNote = useCallback(async (noteId) => {
        if (!noteId) return;
        setSelectedNote(await getNote(noteId));
    }, []);

    const selectNote = useCallback((noteId) => {
        setOperatorTextKey(null);
        setGuidePage(null);
        setSelectedNoteId(noteId);
        loadNote(noteId).catch((err) => console.error(err));
    }, [loadNote]);

    // A new folder clears the note selection.
    const selectFolder = useCallback(() => {
        setOperatorTextKey(null);
        setGuidePage(null);
        setSelectedNoteId(null);
        setSelectedNote(null);
    }, []);

    const selectOperatorText = useCallback((key) => {
        setSelectedNoteId(null);
        setSelectedNote(null);
        setGuidePage(null);
        setOperatorTextKey(key);
    }, []);

    /** page: { id, folderPath, title } of the guide, or null. */
    const selectGuidePage = useCallback((page) => {
        setSelectedNoteId(null);
        setSelectedNote(null);
        setOperatorTextKey(null);
        setGuidePage(page);
    }, []);

    const openWikiLink = useCallback(async (title) => {
        try {
            setGuidePage(null);
            setSelectedNote(await getNoteByTitle(title));
        } catch {
            alert(`Note "${title}" nicht gefunden`);
        }
    }, []);

    const refreshNote = useCallback(() => {
        loadNote(selectedNote?.id).catch((err) => console.error(err));
    }, [loadNote, selectedNote]);

    return {
        selectedNoteId, selectedNote, selectNote, selectFolder, openWikiLink, refreshNote, operatorTextKey, selectOperatorText,
        guidePage, selectGuidePage,
    };
}
