import { getQuestDisplayName, getQuestLocation } from '../adapter/questConverter.js';

export const EMPTY_QUEST_FILTERS = { name: '', questreihe: false, gruppe: '', ort: '', status: '' };

const toLower = (value) => (typeof value === 'string' ? value.toLowerCase() : '');

/** A quest belongs to a series when it has a previous quest. */
export const isInSeries = (quest) => (quest.previousQuestId ?? 0) > 0;

export function filterQuests(quests, filters) {
    return quests.filter((quest) => {
        const nameMatch = !filters.name || getQuestDisplayName(quest) === filters.name;
        const seriesMatch = filters.questreihe ? isInSeries(quest) : true;
        const groupMatch = !filters.gruppe || toLower(quest.group).includes(toLower(filters.gruppe));
        const locationMatch = !filters.ort || getQuestLocation(quest) === filters.ort;
        const statusMatch = !filters.status || toLower(quest.status) === toLower(filters.status);
        return nameMatch && seriesMatch && groupMatch && locationMatch && statusMatch;
    });
}

// At most two quests are active at the same time.
export const MAX_ACTIVE_QUESTS = 2;

export function canActivateQuest(quest, quests) {
    return quest.active || quests.filter((other) => other.active).length < MAX_ACTIVE_QUESTS;
}
