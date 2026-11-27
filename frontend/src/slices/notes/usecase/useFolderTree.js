import { useCallback, useEffect, useState } from 'react';
import * as notesGateway from '../framework/api/notesGateway.js';

export const ENTRY_TYPE = { FOLDER: 'folder', NOTE: 'note' };

export const CONTEXT_ACTION = {
    NEW_FOLDER: 'new-folder',
    NEW_NOTE: 'new-note',
    RENAME: 'rename',
    DELETE: 'delete',
};

const EMPTY_TREE = [];

// Each context action asks the user and calls one gateway function. false = cancelled.
const CONTEXT_ACTIONS = {
    [CONTEXT_ACTION.NEW_FOLDER]: async ({ type, id }) => {
        const name = prompt('Folder name:');
        if (!name) return false;
        await notesGateway.createFolder(name, type === ENTRY_TYPE.FOLDER ? id : null);
        return true;
    },
    [CONTEXT_ACTION.NEW_NOTE]: async ({ id }) => {
        const title = prompt('Note title:');
        if (!title) return false;
        await notesGateway.createNote(title, id);
        return true;
    },
    [CONTEXT_ACTION.RENAME]: async ({ type, id }) => {
        const newName = prompt('New name:');
        if (!newName) return false;
        if (type === ENTRY_TYPE.FOLDER) await notesGateway.renameFolder(id, newName);
        else await notesGateway.renameNote(id, newName);
        return true;
    },
    [CONTEXT_ACTION.DELETE]: async ({ type, id }) => {
        if (!window.confirm('Delete?')) return false;
        if (type === ENTRY_TYPE.FOLDER) await notesGateway.deleteFolder(id);
        else await notesGateway.deleteNote(id);
        return true;
    },
};

/** Folder tree with selection, drag and drop and context menu. */
export function useFolderTree(onSelectFolder) {
    const [tree, setTree] = useState(EMPTY_TREE);
    const [selectedFolderId, setSelectedFolderId] = useState(null);
    const [collapseTrigger, setCollapseTrigger] = useState(0);
    const [contextMenu, setContextMenu] = useState(null);

    const loadTree = useCallback(async () => {
        const loaded = await notesGateway.getFolderTree();
        setTree(loaded ?? EMPTY_TREE);
        return loaded;
    }, []);

    // The first folder is selected once after the first load.
    useEffect(() => {
        loadTree()
            .then((loaded) => {
                const first = loaded?.[0];
                if (!first) return;
                setSelectedFolderId(first.id);
                onSelectFolder?.(first.id);
            })
            .catch((err) => console.error(err));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [loadTree]);

    const reloadAfter = async (action) => {
        try {
            await action();
            await loadTree();
        } catch (err) {
            console.error(err);
        }
    };

    const moveFolder = (folderId, targetFolderId) => {
        if (folderId === targetFolderId) return;
        reloadAfter(() => notesGateway.moveFolder(folderId, targetFolderId));
    };

    const moveNote = (noteId, targetFolderId) => reloadAfter(() => notesGateway.moveNote(noteId, targetFolderId));

    const openContextMenu = (event, type, id) => {
        event.preventDefault();
        setContextMenu({ x: event.clientX, y: event.clientY, type, id });
    };

    const closeContextMenu = () => setContextMenu(null);

    const runContextAction = async (actionName) => {
        if (!contextMenu) return;
        try {
            const done = await CONTEXT_ACTIONS[actionName](contextMenu);
            if (!done) return;
            closeContextMenu();
            await loadTree();
        } catch (err) {
            console.error(err);
        }
    };

    return {
        tree,
        selectedFolderId,
        selectFolder: setSelectedFolderId,
        collapseTrigger,
        collapseAll: () => setCollapseTrigger((current) => current + 1),
        moveFolder,
        moveNote,
        contextMenu,
        openContextMenu,
        closeContextMenu,
        runContextAction,
    };
}
