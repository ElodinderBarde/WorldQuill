import { compareText } from '@/core/usecase/sorting.js';
import { getQuestDisplayName } from '../adapter/questConverter.js';

// Quest lines from previousQuestId: a head quest and its follow-up quests as a tree. Pure functions.
// A quest can have several follow-up quests (branches), so a line is a tree and not a list.

const byName = (left, right) => compareText(getQuestDisplayName(left), getQuestDisplayName(right));

function followUpsByPrevious(quests, knownIds) {
    const followUps = new Map();
    quests
        .filter((quest) => knownIds.has(quest.previousQuestId))
        .forEach((quest) => followUps.set(quest.previousQuestId, [...(followUps.get(quest.previousQuestId) ?? []), quest]));
    followUps.forEach((list) => list.sort(byName));
    return followUps;
}

// visited stops a cycle in damaged data (A follows B, B follows A).
function toNode(quest, followUps, visited) {
    visited.add(quest.questID);
    const children = (followUps.get(quest.questID) ?? [])
        .filter((next) => !visited.has(next.questID))
        .map((next) => toNode(next, followUps, visited));
    return { quest, followUps: children };
}

/** Lines with at least one follow-up quest: [{ quest, followUps: [{ quest, followUps }] }], sorted by name. */
export function toQuestLines(quests) {
    const knownIds = new Set(quests.map((quest) => quest.questID));
    const followUps = followUpsByPrevious(quests, knownIds);
    const visited = new Set();
    return quests
        .filter((quest) => !knownIds.has(quest.previousQuestId) && followUps.has(quest.questID))
        .sort(byName)
        .map((head) => toNode(head, followUps, visited));
}

/** All quest ids of a line node (head and every follow-up quest). */
export function questIdsOf(node) {
    return [node.quest.questID, ...node.followUps.flatMap(questIdsOf)];
}

/** Options of the filter "Questreihe": value = id of the head quest. */
export function toQuestLineOptions(lines) {
    return lines.map((line) => ({ value: String(line.quest.questID), label: getQuestDisplayName(line.quest) }));
}

/** Ids of the line whose head quest has this id; null when no line has this head. */
export function questIdsOfLine(quests, headQuestId) {
    const line = toQuestLines(quests).find((candidate) => candidate.quest.questID === headQuestId);
    return line ? new Set(questIdsOf(line)) : null;
}
