import { useCallback } from 'react';
import { useNotesDraft } from '@/core/adapter/hooks/useNotesDraft.js';
import { updateQuestNotes } from '../framework/api/questGateway.js';

/** Notes draft of one quest, saved with PUT /api/quests/{id}/notes. */
function useQuestNotesDraft(quest) {
    const questId = quest?.questID;
    const initialNotes = quest?.notes || '';
    const load = useCallback(() => initialNotes, [initialNotes]);
    const save = useCallback((text) => updateQuestNotes(questId, text).then(() => text), [questId]);
    return { questId, draft: useNotesDraft(load, save) };
}

/** Notes modal of the quest board. */
export function useQuestBoardNotes(quest, onSaved) {
    const { draft } = useQuestNotesDraft(quest);

    const saveAndClose = async () => {
        if (await draft.save()) onSaved();
        else alert('Fehler beim Speichern.');
    };

    return { ...draft, save: saveAndClose };
}

/** Notes of the active quest on the home page. */
export function useActiveQuestNotes(quest, onSaved) {
    const { questId, draft } = useQuestNotesDraft(quest);

    const saveAndUpdate = async () => {
        if (await draft.save()) onSaved(questId, draft.text);
    };

    return { ...draft, save: saveAndUpdate };
}
