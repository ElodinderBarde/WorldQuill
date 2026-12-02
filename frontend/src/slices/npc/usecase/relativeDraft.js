// Relatives that the user enters by hand. Entry: { npcId, name, relationType }.
// A pair of NPCs has one relation (same rule as the backend): a new role for the same NPC replaces the old one.

export const withRelative = (relatives, entry) => [...relatives.filter((relative) => relative.npcId !== entry.npcId), entry];

export const withoutRelative = (relatives, npcId) => relatives.filter((relative) => relative.npcId !== npcId);

/** A choice can be added when an NPC and a role are chosen. */
export const isCompleteRelative = (choice) => Boolean(choice?.npcId && choice?.relationType);
