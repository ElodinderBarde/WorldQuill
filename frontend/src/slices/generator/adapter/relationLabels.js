import { RELATION } from '../usecase/familyTreeLayout.js';

// Display texts of the backend RelationType values. Order = order of the groups in the family list.
const RELATION_TEXTS = [
    [RELATION.PARTNER, 'Partner', 'Partner'],
    [RELATION.PARENT, 'Elternteil', 'Eltern'],
    [RELATION.SIBLING, 'Geschwister', 'Geschwister'],
    [RELATION.CHILD, 'Kind', 'Kinder'],
    [RELATION.GRANDPARENT, 'Grosselternteil', 'Grosseltern'],
    [RELATION.GRANDCHILD, 'Enkel', 'Enkel'],
    [RELATION.PARENT_IN_LAW, 'Schwiegerelternteil', 'Schwiegereltern'],
    [RELATION.SIBLING_IN_LAW, 'Schwager/Schwägerin', 'Schwäger'],
    [RELATION.CHILD_IN_LAW, 'Schwiegerkind', 'Schwiegerkinder'],
];

/** Options of a role select, in the order of the family groups: [{ value, label }]. */
export const RELATION_OPTIONS = RELATION_TEXTS.map(([value, singular]) => ({ value, label: singular }));

const SINGULAR = Object.fromEntries(RELATION_TEXTS.map(([type, singular]) => [type, singular]));

export function toRelationLabel(relationType) {
    return SINGULAR[relationType] ?? relationType;
}

/** Relatives grouped by role, in the fixed group order: [{ relationType, label, members }]. Empty groups are left out. */
export function groupByRelation(relatives) {
    return RELATION_TEXTS
        .map(([relationType, , plural]) => ({
            relationType,
            label: plural,
            members: relatives.filter((relative) => relative.relationType === relationType),
        }))
        .filter((group) => group.members.length > 0);
}

export const toFullName = (npc) => [npc?.firstname, npc?.lastname].filter(Boolean).join(' ') || 'Unbenannt';
