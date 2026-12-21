import { useCallback, useEffect, useState } from 'react';
import { getNote, getNoteByTitle, updateNote } from '@/slices/notes/framework/api/notesGateway.js';
import { getBacklinks, saveEntityNote } from '../framework/api/worldGateway.js';

const EMPTY_SELECTION = null;

/**
 * Note that is open in the World view.
 * selection: { title, noteId, entity } — entity { type, id } is set for notes of tree entries;
 * a free note (from the search or a wiki link) has no entity.
 * An entity without note gets one with the first save.
 */
export function useWorldNote(onEntityNoteCreated) {
    const [selection, setSelection] = useState(EMPTY_SELECTION);
    const [content, setContent] = useState('');
    const [savedContent, setSavedContent] = useState('');
    const [backlinks, setBacklinks] = useState([]);
    const [message, setMessage] = useState('');

    const noteId = selection?.noteId ?? null;

    useEffect(() => {
        let active = true;
        setMessage('');
        if (!noteId) {
            setContent('');
            setSavedContent('');
            setBacklinks([]);
            return undefined;
        }
        Promise.all([getNote(noteId), getBacklinks(noteId)])
            .then(([note, links]) => {
                if (!active) return;
                setContent(note.content ?? '');
                setSavedContent(note.content ?? '');
                setBacklinks(links);
            })
            .catch((err) => {
                console.error(err);
                if (active) setMessage('Notiz konnte nicht geladen werden.');
            });
        return () => { active = false; };
    }, [noteId]);

    // edit: the note opens in edit mode (new note).
    const openEntity = useCallback((node, { edit = false } = {}) => {
        setSelection({ title: node.name, noteId: node.noteId ?? null, entity: { type: node.type, id: node.id }, editRequested: edit });
    }, []);

    const openNote = useCallback((hit, { edit = false } = {}) => {
        setSelection({ title: hit.title, noteId: hit.id, entity: null, editRequested: edit });
    }, []);

    const openWikiLink = useCallback(async (title) => {
        try {
            const note = await getNoteByTitle(title);
            setSelection({ title: note.title, noteId: note.id, entity: null });
        } catch {
            setMessage(`Keine Notiz mit dem Titel "${title}" gefunden.`);
        }
    }, []);

    const save = useCallback(async () => {
        if (!selection) return;
        try {
            if (selection.noteId) {
                await updateNote(selection.noteId, selection.title, content);
            } else {
                const { noteId: newNoteId } = await saveEntityNote(selection.entity.type, selection.entity.id, content);
                setSelection((current) => ({ ...current, noteId: newNoteId }));
                onEntityNoteCreated?.();
            }
            setSavedContent(content);
            setMessage('Gespeichert.');
        } catch (err) {
            console.error(err);
            setMessage('Speichern fehlgeschlagen.');
        }
    }, [selection, content, onEntityNoteCreated]);

    /** The open note got a new name in the tree. */
    const retitle = useCallback((renamedNoteId, title) => {
        setSelection((current) => (current?.noteId === renamedNoteId ? { ...current, title } : current));
    }, []);

    const sameEntity = (current, node) => current?.entity?.type === node.type && current.entity.id === node.id;

    /** An entry of the tree got a new name: the open note of it shows the new title. */
    const retitleEntity = useCallback((node, title) => {
        setSelection((current) => (sameEntity(current, node) ? { ...current, title } : current));
    }, []);

    /** An entry of the tree was deleted: its note is no longer open. */
    const closeEntity = useCallback((node) => {
        setSelection((current) => (sameEntity(current, node) ? EMPTY_SELECTION : current));
    }, []);

    /** The open note went into the recycle bin: nothing is open any more. */
    /** The world of the open note is gone (delete of the world). */
    const close = useCallback(() => setSelection(EMPTY_SELECTION), []);

    const closeIfAmong = useCallback((noteIds) => {
        setSelection((current) => (current && noteIds.includes(current.noteId) && !current.entity ? EMPTY_SELECTION : current));
    }, []);

    return {
        selection,
        retitle,
        retitleEntity,
        closeEntity,
        close,
        closeIfAmong,
        content,
        setContent,
        isDirty: content !== savedContent,
        backlinks,
        message,
        openEntity,
        openNote,
        openWikiLink,
        save,
    };
}
