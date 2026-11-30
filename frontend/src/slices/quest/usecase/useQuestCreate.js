import { useState } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { useWorlds } from '@/slices/world/usecase/worldsContext.js';
import { createQuest, getQuests } from '../framework/api/questGateway.js';

const EMPTY_LIST = [];

export const EMPTY_QUEST_FORM = {
    questname: '',
    description: '',
    group: '',
    priceItem: '',
    priceGold: 0,
    // QuestCreateDTO.isActive: Lombok creates isActive()/setActive(), so the JSON property is "active".
    active: false,
    status: 'offen',
    questlocationId: '',
    previousQuestId: null,
    notes: '',
};

/** Form of a new quest. The quest belongs to the active world (WorldsProvider). */
export function useQuestCreate() {
    const { activeWorldId } = useWorlds();
    const [quest, setQuest] = useState(EMPTY_QUEST_FORM);
    const { data: previousQuests } = useResource(getQuests, EMPTY_LIST);

    const handleChange = (event) => {
        const { name, value, type, checked } = event.target;
        setQuest((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }));
    };

    const save = async () => {
        try {
            await createQuest({ ...quest, campaignId: activeWorldId });
            alert('Quest erfolgreich gespeichert');
            setQuest(EMPTY_QUEST_FORM);
        } catch (err) {
            console.error(err);
            alert('Fehler beim Speichern der Quest. Bitte versuchen Sie es erneut.');
        }
    };

    return { quest, previousQuests: previousQuests ?? EMPTY_LIST, handleChange, save };
}
