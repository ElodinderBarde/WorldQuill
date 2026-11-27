import { useCallback, useEffect, useState } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { getActiveQuests } from '../framework/api/questGateway.js';

const EMPTY_LIST = [];

/** Active quests of the home page and the quest shown there. The first quest is preselected. */
export function useActiveQuests() {
    const { data: quests, setData: setQuests } = useResource(getActiveQuests, EMPTY_LIST);
    const [activeQuestId, setActiveQuestId] = useState(null);

    useEffect(() => {
        if (activeQuestId === null && quests?.length > 0) setActiveQuestId(quests[0].questID);
    }, [quests, activeQuestId]);

    const keepSavedNotes = useCallback((questId, notes) => {
        setQuests((current) => current.map((quest) => (quest.questID === questId ? { ...quest, notes } : quest)));
    }, [setQuests]);

    const safeQuests = quests ?? EMPTY_LIST;
    const activeQuest = safeQuests.find((quest) => quest.questID === activeQuestId) ?? null;

    return { quests: safeQuests, activeQuest, activeQuestId, selectQuest: setActiveQuestId, keepSavedNotes };
}
