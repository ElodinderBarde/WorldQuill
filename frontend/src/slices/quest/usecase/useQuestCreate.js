import { useEffect, useState } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { useWorlds } from '@/slices/world/usecase/worldsContext.js';
import { createQuest, getQuests, updateQuest } from '../framework/api/questGateway.js';
import { EMPTY_QUEST_FORM, previousQuestChoices, toQuestForm } from './questForm.js';

const EMPTY_LIST = [];

export { EMPTY_QUEST_FORM };

/**
 * Form of a new quest, or of the quest in editedQuest (QuestDto). A new quest belongs to the active world
 * (WorldsProvider). onSaved runs after a successful save, onCancel ends the editing.
 */
export function useQuestCreate({ editedQuest = null, onSaved, onCancel } = {}) {
    const { activeWorldId } = useWorlds();
    const [quest, setQuest] = useState(EMPTY_QUEST_FORM);
    const { data: quests, reload } = useResource(getQuests, EMPTY_LIST);
    const editedQuestId = editedQuest?.questID ?? null;

    useEffect(() => {
        setQuest(editedQuest ? toQuestForm(editedQuest) : EMPTY_QUEST_FORM);
    }, [editedQuest]);

    const handleChange = (event) => {
        const { name, value, type, checked } = event.target;
        setQuest((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }));
    };

    const save = async () => {
        try {
            if (editedQuestId != null) {
                await updateQuest(editedQuestId, quest);
            } else {
                await createQuest({ ...quest, campaignId: activeWorldId });
                alert('Quest erfolgreich gespeichert');
                setQuest(EMPTY_QUEST_FORM);
            }
            reload();
            onSaved?.();
        } catch (err) {
            console.error(err);
            alert('Fehler beim Speichern der Quest. Bitte versuchen Sie es erneut.');
        }
    };

    const cancel = () => {
        setQuest(EMPTY_QUEST_FORM);
        onCancel?.();
    };

    return {
        quest,
        editing: editedQuestId != null,
        previousQuests: previousQuestChoices(quests ?? EMPTY_LIST, editedQuestId),
        handleChange,
        save,
        cancel,
    };
}
