// Groups of elements: elements with the same groupId are selected, moved and turned together, but every element
// keeps its own look (unlike merging, where the first element gives the look to all). Pure functions.

/** All elements of the document. */
const allElements = (document) => document.layers.flatMap((layer) => layer.elements);

/** The ids plus every element that shares a group with one of them, in document order for the added ones. */
export function withGroupMembers(document, ids) {
    const groupIds = new Set(allElements(document).filter((element) => ids.includes(element.id) && element.groupId).map((element) => element.groupId));
    if (groupIds.size === 0) return ids;
    const members = allElements(document).filter((element) => groupIds.has(element.groupId)).map((element) => element.id);
    return [...new Set([...ids, ...members])];
}

/** True when the elements are not yet exactly one group: grouping them changes something. */
export function canGroup(elements) {
    if (elements.length < 2) return false;
    const groupId = elements[0].groupId;
    return !groupId || elements.some((element) => element.groupId !== groupId);
}

export const hasGroup = (elements) => elements.some((element) => element.groupId);

/** The elements as one new group (an old group of a member ends for the selected members). */
export function groupElements(elements, newId) {
    const groupId = newId();
    return elements.map((element) => ({ ...element, groupId }));
}

/** The elements without group. */
export const ungroupElements = (elements) => elements.map((element) => {
    const { groupId: _GROUP, ...rest } = element;
    return rest;
});

/** Copies keep their groups among each other, but never join the group of the originals. */
export function renewGroups(elements, newId) {
    const fresh = new Map();
    return elements.map((element) => {
        if (!element.groupId) return element;
        if (!fresh.has(element.groupId)) fresh.set(element.groupId, newId());
        return { ...element, groupId: fresh.get(element.groupId) };
    });
}
