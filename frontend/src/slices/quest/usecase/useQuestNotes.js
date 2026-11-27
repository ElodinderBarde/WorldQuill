import { useCallback } from 'react';
import { useNotesDraft } from '@/core/adapter/hooks/useNotesDraft.js';
import { updateQuestNotes, updateQuestNotesUpperCasePath } from '../framework/api/questGateway.js';

/** Notes modal of the quest board (PUT /api/Quest/{id}/notes). */
export function useQuestBoardNotes(quest, onSaved) {
    const questId = quest?.questID;
    const initialNotes = quest?.notes || '';
    const load = useCallback(() => initialNotes, [initialNotes]);
    const save = useCallback((text) => updateQuestNotesUpperCasePath(questId, text).then(() => text), [questId]);
    const draft = useNotesDraft(load, save);

    const saveAndClose = async () => {
        if (await draft.save()) onSaved();
        else alert('Fehler beim Speichern.');
    };

    return { ...draft, save: saveAndClose };
}

/** Notes of the active quest on the home page (PUT /api/quest/{id}/notes). */
export function useActiveQuestNotes(quest, onSaved) {
    const questId = quest?.questID;
    const initialNotes = quest?.notes || '';
    const load = useCallback(() => initialNotes, [initialNotes]);
    const save = useCallback((text) => updateQuestNotes(questId, text).then(() => text), [questId]);
    const draft = useNotesDraft(load, save);

    const saveAndUpdate = async () => {
        if (await draft.save()) onSaved(questId, draft.text);
    };

    return { ...draft, save: saveAndUpdate };
}
