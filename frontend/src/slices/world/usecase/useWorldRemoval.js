import { useCallback, useState } from 'react';
import { deleteWorld, getWorldRemovalPreview } from '../framework/api/worldGateway.js';
import { useWorlds } from './worldsContext.js';
import { confirmsRemoval, worldRemovalQuestion } from './worldRemoval.js';

/**
 * Delete of a whole world from the World tree. The user sees what goes and types the name of the world to confirm.
 * onRemoved(): after the delete (the page closes the open note); the list of worlds loads again, the next world
 * becomes the active one.
 */
export function useWorldRemoval(onRemoved) {
    const { reloadWorlds } = useWorlds();
    const [message, setMessage] = useState('');

    const removeWorld = useCallback(async (worldNode) => {
        setMessage('');
        try {
            const preview = await getWorldRemovalPreview(worldNode.id);
            const typedName = window.prompt(worldRemovalQuestion(preview));
            if (typedName == null) return;
            if (!confirmsRemoval(typedName, preview.worldName)) {
                setMessage('Der Name stimmt nicht. Die Welt ist nicht gelöscht.');
                return;
            }
            await deleteWorld(worldNode.id);
            onRemoved?.();
            await reloadWorlds();
            setMessage(`Welt "${preview.worldName}" ist gelöscht.`);
        } catch (err) {
            console.error(err);
            setMessage(err?.message ? `Löschen fehlgeschlagen. ${err.message}` : 'Löschen fehlgeschlagen.');
        }
    }, [onRemoved, reloadWorlds]);

    return { removeWorld, message };
}
