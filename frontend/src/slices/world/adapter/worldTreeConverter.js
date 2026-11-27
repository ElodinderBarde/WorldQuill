// Converts the World tree of the backend into the view model of TreeView.

export const NODE_TYPE = {
    GROUP: 'GROUP',
    CAMPAIGN: 'CAMPAIGN',
    CITY: 'CITY',
    VILLAGE: 'VILLAGE',
    SHOP: 'SHOP',
    CLAN: 'CLAN',
    QUEST: 'QUEST',
    NPC: 'NPC',
};

const TYPE_LABELS = {
    [NODE_TYPE.CAMPAIGN]: 'Welt',
    [NODE_TYPE.CITY]: 'Stadt',
    [NODE_TYPE.VILLAGE]: 'Dorf',
    [NODE_TYPE.SHOP]: 'Shop',
    [NODE_TYPE.CLAN]: 'Clan',
    [NODE_TYPE.QUEST]: 'Quest',
    [NODE_TYPE.NPC]: 'NPC',
};

/** Entities with a note; groups and the campaign have none. */
export const hasNoteSlot = (node) => node.type !== NODE_TYPE.GROUP && node.type !== NODE_TYPE.CAMPAIGN;

export const typeLabel = (type) => TYPE_LABELS[type] ?? '';

/**
 * Adds a unique key to every node. Group names repeat ("Shops" in every settlement) and an NPC
 * appears several times (in its clan and in "Alle NPCs"), so the key contains the path.
 */
export function toTreeViewModel(node, parentKey = '') {
    if (!node) return null;
    const ownKey = node.type === NODE_TYPE.GROUP ? `group:${node.name}` : `${node.type}:${node.id}`;
    const key = parentKey ? `${parentKey}/${ownKey}` : ownKey;
    return {
        ...node,
        key,
        children: (node.children ?? []).map((child) => toTreeViewModel(child, key)),
    };
}

/** Number of entities below a group, shown behind the group name. */
export const countEntities = (node) =>
    (node.children ?? []).reduce((sum, child) => sum + (child.type === NODE_TYPE.GROUP ? countEntities(child) : 1), 0);
