import { useCallback, useMemo, useState } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { useFilter } from '@/core/adapter/hooks/useFilter.js';
import { completeQuest, deleteQuest, getQuests, reopenQuest, setQuestActive } from '../framework/api/questGateway.js';
import { getQuestDisplayName, toQuestFilterOptions } from '../adapter/questConverter.js';
import { EMPTY_QUEST_FILTERS, filterQuests } from './questFilter.js';

const EMPTY_LIST = [];

export function useQuestBoard() {
    const { data: quests, reload } = useResource(getQuests, EMPTY_LIST);
    const { filters, setFilter, filtered } = useFilter(quests, filterQuests, EMPTY_QUEST_FILTERS);
    const filterOptions = useMemo(() => toQuestFilterOptions(quests ?? EMPTY_LIST), [quests]);
    const [notesQuest, setNotesQuest] = useState(null);

    const runAndReload = useCallback(async (action, failureMessage) => {
        try {
            await action();
            reload();
        } catch (err) {
            console.error(err);
            alert(failureMessage);
        }
    }, [reload]);

    const toggleActive = (quest) => runAndReload(() => setQuestActive(quest.questID, !quest.active), 'Fehler beim Speichern.');
    const complete = (quest) => runAndReload(() => completeQuest(quest.questID), 'Fehler beim Abschließen der Quest.');
    const reopen = (quest) => runAndReload(() => reopenQuest(quest.questID), 'Fehler beim reaktivieren der Quest.');
    const remove = (quest) => {
        if (!window.confirm(`Quest "${getQuestDisplayName(quest)}" mit ihrer Notiz endgültig entfernen?`)) return;
        runAndReload(() => deleteQuest(quest.questID), 'Fehler beim Entfernen der Quest.');
    };

    const closeNotes = useCallback(() => {
        setNotesQuest(null);
        reload();
    }, [reload]);

    return {
        quests: filtered,
        filters,
        setFilter,
        filterOptions,
        toggleActive,
        complete,
        reopen,
        remove,
        notesQuest,
        openNotes: setNotesQuest,
        closeNotes,
    };
}
