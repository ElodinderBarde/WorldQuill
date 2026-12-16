import { compareText } from '@/core/usecase/sorting.js';
import { toGroupedLocationOptions } from '../../world/adapter/locationConverter.js';

// Accessors for QuestDto (all quest read endpoints of /api/quests return QuestDto).

export const QUEST_STATUS = { OPEN: 'offen', COMPLETED: 'abgeschlossen' };

export const getQuestLocation = (quest) => quest.locationName || null;

export const getQuestDisplayName = (quest) => quest.questName || '-';

export const isQuestCompleted = (quest) => (quest.status || '').toLowerCase() === QUEST_STATUS.COMPLETED;

export const questGold = (quest) => quest.priceGold ?? 0;

export const questItem = (quest) => quest.priceItem || '-';

const isFilledText = (value) => typeof value === 'string' && value.trim() !== '';

const uniqueSortedText = (values) => Array.from(new Set(values.filter(isFilledText))).sort((left, right) => compareText(left, right));

const OTHER_PLACES = 'Weitere';
const byName = (place) => place.name;

/**
 * Distinct quest names and the places of the quests for the filter. The places are options { value: name, label,
 * group }, grouped by faction and kind like the place selects; a place missing in locations comes last.
 */
export function toQuestFilterOptions(quests, locations = []) {
    const questPlaces = new Set(uniqueSortedText(quests.map(getQuestLocation)));
    const grouped = toGroupedLocationOptions(locations, byName).filter((option) => questPlaces.has(option.value));
    const known = new Set(grouped.map((option) => option.value));
    const others = [...questPlaces].filter((name) => !known.has(name))
        .map((name) => ({ value: name, label: name, group: OTHER_PLACES }));
    return {
        names: uniqueSortedText(quests.map((quest) => quest.questName)),
        locations: [...grouped, ...others],
    };
}
