import { useCallback } from 'react';
import { useNotesDraft } from '@/core/adapter/hooks/useNotesDraft.js';
import { updateNpcNotes } from '../framework/api/npcGateway.js';

/** Notes of one NPC; saving writes PUT /api/npcs/{npcId}/notes. */
export function useNpcNotes(npc) {
    const npcId = npc?.npcId;
    const savedNotes = npc?.notes ?? '';

    const load = useCallback(() => savedNotes, [savedNotes]);
    const save = useCallback(async (text) => {
        if (!npcId) return undefined;
        return updateNpcNotes(npcId, text).then(() => text);
    }, [npcId]);

    const draft = useNotesDraft(load, save);

    const saveWithFeedback = useCallback(async () => {
        if (!npcId) return;
        const saved = await draft.save();
        alert(saved ? 'Notiz gespeichert!' : 'Fehler beim Speichern.');
    }, [npcId, draft]);

    return { ...draft, save: saveWithFeedback };
}
