// Quests of an NPC on the NPC page. Pure functions.
import { compareText } from '../../../core/usecase/sorting.js';

/** Quests the NPC is not in yet, sorted by name. */
export function addableQuests(quests, links) {
    const linked = new Set(links.map((link) => link.questId));
    return quests
        .filter((quest) => !linked.has(quest.questID))
        .sort((left, right) => compareText(left.questName, right.questName, 'de', { sensitivity: 'base' }));
}
