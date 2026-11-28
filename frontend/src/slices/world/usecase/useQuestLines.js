import { useCallback, useState } from 'react';
import { createNote, getNoteByTitle, updateNote } from '@/slices/notes/framework/api/notesGateway.js';
import { reorderQuestLine } from '../framework/api/worldGateway.js';
import { NODE_TYPE } from '../adapter/worldTreeConverter.js';
import { indexNoteContent, indexNoteTitle } from '../adapter/questLineIndex.js';

/**
 * Quest lines: order dialog (drag and drop) and index note (numbered [[links]] in the root folder of the own notes).
 * world: { campaignId, nodes, reload }; onOpenNote(node): the index note is opened.
 */
export function useQuestLines(world, onOpenNote) {
    const [editedLine, setEditedLine] = useState(null);
    const [message, setMessage] = useState('');

    const saveOrder = useCallback(async (quests) => {
        setMessage('');
        try {
            await reorderQuestLine(world.campaignId, quests.map((quest) => quest.id));
            setEditedLine(null);
            world.reload();
        } catch (err) {
            setMessage(err?.message ?? 'Reihenfolge konnte nicht gespeichert werden.');
        }
    }, [world]);

    /** Creates the index note or writes the list again into the existing one. */
    const writeIndexNote = useCallback(async (lineNode, quests = lineNode.children) => {
        setMessage('');
        const title = indexNoteTitle(lineNode);
        const content = indexNoteContent(lineNode, quests);
        try {
            const existing = await getNoteByTitle(title).catch(() => null);
            let noteId = existing?.id;
            if (!noteId) {
                const root = world.nodes.find((node) => node.type === NODE_TYPE.FOLDER && node.isRoot);
                noteId = (await createNote(title, root?.id ?? null)).id;
            }
            await updateNote(noteId, title, content);
            world.reload();
            onOpenNote?.({ type: NODE_TYPE.NOTE, id: noteId, name: title });
        } catch (err) {
            setMessage(err?.message ?? 'Indexnotiz konnte nicht geschrieben werden.');
        }
    }, [world, onOpenNote]);

    return {
        editedLine,
        editOrder: setEditedLine,
        cancelOrder: () => setEditedLine(null),
        saveOrder,
        writeIndexNote,
        message,
    };
}
