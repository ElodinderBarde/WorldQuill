// Index note of a quest line: title and Markdown list of the quests in order. Pure functions.

export const QUEST_LINE_SUBTYPE = 'QUEST_LINE';

export const isQuestLine = (node) => node?.type === 'GROUP' && node.subtype === QUEST_LINE_SUBTYPE;

export const indexNoteTitle = (lineNode) => lineNode.name;

/** Numbered list of wiki links; the note can be extended by hand below the list. */
export function indexNoteContent(lineNode, quests = lineNode.children) {
    const items = quests.map((quest, index) => `${index + 1}. [[${quest.name}]]`);
    return [`# ${lineNode.name}`, '', 'Reihenfolge der Quests (erzeugt aus der Questreihe):', '', ...items, ''].join('\n');
}

/** Moves the quest at index from to index to (drag and drop in the order dialog). */
export function moveItem(list, from, to) {
    if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) return list;
    const next = [...list];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    return next;
}
