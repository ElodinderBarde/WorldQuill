// Checked NPCs of the list (bulk actions). Pure functions on a Set of NPC ids.

/** The set with the id added, or removed when it was in it. */
export function toggledId(checked, npcId) {
    const next = new Set(checked);
    if (next.has(npcId)) next.delete(npcId); else next.add(npcId);
    return next;
}

/** All loaded NPCs checked, or none when all of them were checked already. */
export function toggledAll(checked, npcs) {
    const ids = npcs.map((npc) => npc.npcId);
    const allChecked = ids.length > 0 && ids.every((id) => checked.has(id));
    return allChecked ? new Set() : new Set(ids);
}
