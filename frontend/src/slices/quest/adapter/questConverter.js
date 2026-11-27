import { compareText } from '@/core/usecase/sorting.js';

// Accessors for QuestDto (all quest read endpoints of /api/quests return QuestDto).

export const QUEST_STATUS = { OPEN: 'offen', COMPLETED: 'abgeschlossen' };

export const getQuestLocation = (quest) => quest.locationName || null;

export const getQuestDisplayName = (quest) => quest.questName || '-';

export const isQuestCompleted = (quest) => (quest.status || '').toLowerCase() === QUEST_STATUS.COMPLETED;

export const questGold = (quest) => quest.priceGold ?? 0;

export const questItem = (quest) => quest.priceItem || '-';

const isFilledText = (value) => typeof value === 'string' && value.trim() !== '';

const uniqueSortedText = (values) => Array.from(new Set(values.filter(isFilledText))).sort((left, right) => compareText(left, right));

/** Distinct quest names and locations for the filter. */
export function toQuestFilterOptions(quests) {
    return {
        names: uniqueSortedText(quests.map((quest) => quest.questName)),
        locations: uniqueSortedText(quests.map(getQuestLocation)),
    };
}
