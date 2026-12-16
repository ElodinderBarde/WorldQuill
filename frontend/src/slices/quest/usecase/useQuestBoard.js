import { useCallback, useMemo, useState } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { useFilter } from '@/core/adapter/hooks/useFilter.js';
import { completeQuest, deleteQuest, getQuests, reopenQuest, setQuestActive } from '../framework/api/questGateway.js';
import { getQuestDisplayName, toQuestFilterOptions } from '../adapter/questConverter.js';
import { EMPTY_QUEST_FILTERS, filterQuests } from './questFilter.js';
import { toQuestLineOptions, toQuestLines } from './questLines.js';
import { useLocations } from '@/slices/world/usecase/useLocations.js';

const EMPTY_LIST = [];

export function useQuestBoard() {
    const { data: quests, reload } = useResource(getQuests, EMPTY_LIST);
    const { filters, setFilter, filtered } = useFilter(quests, filterQuests, EMPTY_QUEST_FILTERS);
    const lines = useMemo(() => toQuestLines(quests ?? EMPTY_LIST), [quests]);
    const { locations } = useLocations();
    const filterOptions = useMemo(
        () => ({ ...toQuestFilterOptions(quests ?? EMPTY_LIST, locations), lines: toQuestLineOptions(lines) }),
        [quests, lines, locations],
    );
    const [notesQuest, setNotesQuest] = useState(null);
    const [editedQuest, setEditedQuest] = useState(null);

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
    const complete = (quest) => runAndReload(() => completeQuest(quest.questID), 'Fehler beim Abschliessen der Quest.');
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
        lines,
        selectedLineId: filters.questreihe,
        selectLine: (headQuestId) => setFilter('questreihe', headQuestId == null ? '' : String(headQuestId)),
        toggleActive,
        complete,
        reopen,
        remove,
        notesQuest,
        openNotes: setNotesQuest,
        editedQuest,
        edit: setEditedQuest,
        endEditing: () => setEditedQuest(null),
        editSaved: () => {
            setEditedQuest(null);
            reload();
        },
        closeNotes,
    };
}
