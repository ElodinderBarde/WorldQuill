// Maps GET /api/family-trees/{npcId} to the input of FamilyTreeDiagram (generator slice).

/** Node key of a relative = the NPC id as text, so a click can open the NPC page. */
export function toTreeRelatives(relations) {
    return (relations ?? []).map((relation) => ({
        key: String(relation.relatedNpcId),
        relationType: relation.relationType,
        name: relation.relatedNpcName,
        age: relation.age ?? undefined,
    }));
}

/** Relatives as entries of the relative list: [{ npcId, name, relationType }]. */
export function toRelativeEntries(relations) {
    return (relations ?? []).map((relation) => ({
        npcId: relation.relatedNpcId,
        name: relation.relatedNpcName,
        relationType: relation.relationType,
    }));
}

/** Search result of GET /api/npcs as choice of the relative form: { npcId, name }. */
export function toRelativeChoice(npc) {
    return { npcId: npc.npcId, name: [npc.firstname, npc.lastname].filter(Boolean).join(' ') || `NPC ${npc.npcId}` };
}

export function toTreeSource(npc) {
    return { name: [npc.firstname, npc.lastname].filter(Boolean).join(' '), age: npc.age ?? undefined };
}
