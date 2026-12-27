import { useEffect, useState } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { useWorlds } from '@/slices/world/usecase/worldsContext.js';
import { useCurrency } from '@/slices/world/usecase/useCurrency.js';
import { getItems } from '@/slices/item/framework/api/itemGateway.js';
import { createQuest, getQuests, updateQuest } from '../framework/api/questGateway.js';
import { EMPTY_QUEST_FORM, previousQuestChoices, toQuestForm, toQuestRequest } from './questForm.js';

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
    // Catalog items for the reward suggestions; the request needs the id of the chosen name.
    const { data: items } = useResource(getItems, EMPTY_LIST);
    const currency = useCurrency();
    const editedQuestId = editedQuest?.questID ?? null;

    useEffect(() => {
        setQuest(editedQuest ? toQuestForm(editedQuest, currency.format) : EMPTY_QUEST_FORM);
    }, [editedQuest, currency]);

    const handleChange = (event) => {
        const { name, value, type, checked } = event.target;
        setQuest((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }));
    };

    const save = async () => {
        const { request, error } = toQuestRequest(quest, currency.parse, items ?? EMPTY_LIST);
        if (error) {
            alert(error);
            return;
        }
        try {
            if (editedQuestId != null) {
                await updateQuest(editedQuestId, request);
            } else {
                await createQuest({ ...request, campaignId: activeWorldId });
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
        items: items ?? EMPTY_LIST,
        moneyExample: currency.example,
        handleChange,
        save,
        cancel,
    };
}
