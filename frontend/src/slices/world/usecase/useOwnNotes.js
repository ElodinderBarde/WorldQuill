import { useCallback, useState } from 'react';
import * as notesGateway from '@/slices/notes/framework/api/notesGateway.js';
import { NODE_TYPE, ownItemIds } from '../adapter/worldTreeConverter.js';

const NEW_NOTE_TITLE = 'Neue Notiz';
const NEW_FOLDER_NAME = 'Neuer Ordner';

/**
 * Actions on the own notes and folders in the World tree: create, rename (inline in the tree),
 * move (drag and drop) and delete into the recycle bin.
 *
 * tree: { reloadFolders, expand }; hooks: { onCreatedNote(note), onRenamed(node, name), onTrashed(noteIds), onTrashChanged() }
 */
export function useOwnNotes(tree, hooks) {
    const [editingKey, setEditingKey] = useState(null);
    const [message, setMessage] = useState('');

    const run = useCallback(async (action, failure) => {
        setMessage('');
        try {
            return await action();
        } catch (err) {
            console.error(err);
            setMessage(err?.message ? `${failure} ${err.message}` : failure);
            return null;
        } finally {
            tree.reloadFolders();
        }
    }, [tree]);

    /** Without title: "Neue Notiz", renamed at once in the tree. With title: opens in edit mode. */
    const newNote = useCallback((folder, title = null) => run(async () => {
        const note = await notesGateway.createNote(title ?? NEW_NOTE_TITLE, folder.id);
        tree.expand(folder.key);
        if (!title) setEditingKey(`note:${note.id}`);
        hooks.onCreatedNote?.(note, { edit: Boolean(title) });
        return note;
    }, 'Notiz konnte nicht angelegt werden.'), [run, tree, hooks]);

    /** New top folder of a faction, renamed at once in the tree. */
    const newFactionFolder = useCallback((faction) => run(async () => {
        const folder = await notesGateway.createFactionFolder(NEW_FOLDER_NAME, faction.id);
        tree.expand(faction.key);
        setEditingKey(`folder:${folder.id}`);
        return folder;
    }, 'Ordner konnte nicht angelegt werden.'), [run, tree]);

    const newFolder = useCallback((parent) => run(async () => {
        const folder = await notesGateway.createFolder(NEW_FOLDER_NAME, parent.id);
        tree.expand(parent.key);
        setEditingKey(`folder:${folder.id}`);
        return folder;
    }, 'Ordner konnte nicht angelegt werden.'), [run, tree]);

    const rename = useCallback((node, newName) => {
        setEditingKey(null);
        const name = newName.trim();
        if (!name || name === node.name) return null;
        return run(async () => {
            if (node.type === NODE_TYPE.FOLDER) await notesGateway.renameFolder(node.id, name);
            else await notesGateway.renameNote(node.id, name);
            hooks.onRenamed?.(node, name);
        }, 'Umbenennen fehlgeschlagen.');
    }, [run, hooks]);

    const trash = useCallback((nodes) => {
        const { folderIds, noteIds } = ownItemIds(nodes);
        if (folderIds.length + noteIds.length === 0) return null;
        return run(async () => {
            await notesGateway.moveToTrash(folderIds, noteIds);
            hooks.onTrashed?.(nodes);
            hooks.onTrashChanged?.();
        }, 'Löschen fehlgeschlagen.');
    }, [run, hooks]);

    /** Moves the notes and folders into the target folder, one after the other. */
    const move = useCallback((nodes, target) => {
        const { folderIds, noteIds } = ownItemIds(nodes);
        return run(async () => {
            for (const folderId of folderIds) await notesGateway.moveFolder(folderId, target.id);
            for (const noteId of noteIds) await notesGateway.moveNote(noteId, target.id);
            tree.expand(target.key);
        }, 'Verschieben fehlgeschlagen.');
    }, [run, tree]);

    return {
        editingKey,
        newFactionFolder,
        startRename: (node) => setEditingKey(node.key),
        cancelRename: () => setEditingKey(null),
        newNote,
        newFolder,
        rename,
        trash,
        move,
        message,
    };
}
