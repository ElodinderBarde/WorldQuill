import { useCallback } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { deleteFromTrash, getTrash, restoreFromTrash } from '@/slices/notes/framework/api/notesGateway.js';

const NO_ITEMS = [];

/** Recycle bin of the own notes and folders (24 hours). onRestored: the folder tree must load again. */
export function useNotesTrash(onRestored) {
    const { data: items, reload, error } = useResource(getTrash, NO_ITEMS);

    const restore = useCallback(async (item) => {
        await restoreFromTrash(item.id);
        reload();
        onRestored?.();
    }, [reload, onRestored]);

    const deleteForever = useCallback(async (item) => {
        if (!window.confirm(`"${item.title}" endgültig löschen? Das lässt sich nicht rückgängig machen.`)) return;
        await deleteFromTrash(item.id);
        reload();
    }, [reload]);

    return { items: items ?? NO_ITEMS, failed: Boolean(error), reload, restore, deleteForever };
}
