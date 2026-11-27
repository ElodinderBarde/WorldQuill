import { compareText } from '@/core/usecase/sorting.js';

// The quest responses use different spellings depending on the endpoint.

export const QUEST_STATUS = { OPEN: 'offen', COMPLETED: 'abgeschlossen' };

export function getQuestLocation(quest) {
    return quest.questlocation?.locationName
        || quest.questlocation?.city?.cityName
        || quest.questlocation?.village?.village_name
        || null;
}

export function getQuestDisplayName(quest) {
    return quest.questName || quest.questname || '-';
}

export const isQuestCompleted = (quest) => (quest.status || '').toLowerCase() === QUEST_STATUS.COMPLETED;

export const questGold = (quest) => quest.priceGold ?? quest.price_gold ?? 0;

export const questItem = (quest) => quest.priceItem || quest.price_item || '-';

const isFilledText = (value) => typeof value === 'string' && value.trim() !== '';

const uniqueSortedText = (values) => Array.from(new Set(values.filter(isFilledText))).sort((left, right) => compareText(left, right));

/** Distinct quest names and locations for the filter. */
export function toQuestFilterOptions(quests) {
    return {
        names: uniqueSortedText(quests.map((quest) => quest.questName || quest.questname || quest.monsterName)),
        locations: uniqueSortedText(quests.map(getQuestLocation)),
    };
}
