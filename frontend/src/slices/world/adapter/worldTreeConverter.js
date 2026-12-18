// Converts the World tree of the backend into the view model of TreeView.

import { compareLabels } from '../../../core/usecase/sorting.js';

export const NODE_TYPE = {
    GROUP: 'GROUP',
    CAMPAIGN: 'CAMPAIGN',
    FACTION: 'FACTION',
    CITY: 'CITY',
    VILLAGE: 'VILLAGE',
    SITE: 'SITE',
    BATTLEMAP: 'BATTLEMAP',
    SHOP: 'SHOP',
    CLAN: 'CLAN',
    QUEST: 'QUEST',
    NPC: 'NPC',
    PARTY: 'PARTY',
    PARTY_INVENTORY: 'PARTY_INVENTORY',
    PLAYER: 'PLAYER',
    PLAYER_BACKSTORY: 'PLAYER_BACKSTORY',
    PLAYER_INVENTORY: 'PLAYER_INVENTORY',
    // Own notes (folder tree of the notes area), shown below the campaign.
    FOLDER: 'FOLDER',
    NOTE: 'NOTE',
};

const TYPE_LABELS = {
    [NODE_TYPE.CAMPAIGN]: 'Welt',
    [NODE_TYPE.FACTION]: 'Fraktion',
    [NODE_TYPE.CITY]: 'Stadt',
    [NODE_TYPE.VILLAGE]: 'Dorf',
    [NODE_TYPE.SITE]: 'Anderer Ort',
    [NODE_TYPE.BATTLEMAP]: 'Battlemap',
    [NODE_TYPE.SHOP]: 'Shop',
    [NODE_TYPE.CLAN]: 'Clan',
    [NODE_TYPE.QUEST]: 'Quest',
    [NODE_TYPE.NPC]: 'NPC',
    [NODE_TYPE.PARTY]: 'Party',
    [NODE_TYPE.PARTY_INVENTORY]: 'Gruppeninventar',
    [NODE_TYPE.PLAYER]: 'Spieler',
    [NODE_TYPE.PLAYER_BACKSTORY]: 'Backstory',
    [NODE_TYPE.PLAYER_INVENTORY]: 'Inventar',
    [NODE_TYPE.FOLDER]: 'Ordner',
    [NODE_TYPE.NOTE]: 'Notiz',
};

/** subtype of a religious faction and of the group "Religionen" (WorldTreeInteractor.RELIGION). */
export const RELIGION = 'RELIGION';

export const isReligion = (node) => node?.type === NODE_TYPE.FACTION && node.subtype === RELIGION;

/** Inventories have no note: the World view shows the inventory itself. */
export const INVENTORY_TYPES = [NODE_TYPE.PARTY_INVENTORY, NODE_TYPE.PLAYER_INVENTORY];

/** Factions and settlements: they can be renamed and deleted in the tree. */
export const isEditableEntry = (node) => node?.type === NODE_TYPE.FACTION || SETTLEMENT_TYPES_FOR_EDIT.includes(node?.type);

/** Marker of a group that means "without settlement" or "without faction" (WorldTreeInteractor.WITHOUT_PLACE). */
export const WITHOUT_PLACE = 'WITHOUT_PLACE';

/** City, village, other place and battlemap: they belong to a faction and have shops, residents and quests. */
export const SETTLEMENT_TYPES = [NODE_TYPE.CITY, NODE_TYPE.VILLAGE, NODE_TYPE.SITE, NODE_TYPE.BATTLEMAP];

/** Places of the group "Ortschaften" (a hamlet is a site of type HAMLET); battlemaps have a group of their own. */
export const PLACE_ENTRY_TYPES = [NODE_TYPE.CITY, NODE_TYPE.VILLAGE, NODE_TYPE.SITE];

/** Types of a site (SiteType of the backend) with their names; a site without type is an "Anderer Ort". */
export const SITE_TYPE = Object.freeze({ HAMLET: 'HAMLET', HERMITAGE: 'HERMITAGE', MINE: 'MINE', CROSSROADS: 'CROSSROADS' });
export const SITE_TYPE_LABELS = {
    [SITE_TYPE.HAMLET]: 'Weiler',
    [SITE_TYPE.HERMITAGE]: 'Einsiedelei',
    [SITE_TYPE.MINE]: 'Mine',
    [SITE_TYPE.CROSSROADS]: 'Wegkreuzung',
};

/** Places that a battlemap can belong to (WorldMoveRule in the backend). */
export const BATTLEMAP_PARENT_TYPES = [NODE_TYPE.CITY, NODE_TYPE.VILLAGE, NODE_TYPE.SITE];

/** subtype of the group "Unterortschaften" below a city, village or sub-place (WorldTreeInteractor.SUB_PLACE). */
export const SUB_PLACE = 'SUB_PLACE';
const SUB_PLACES_GROUP_KEY = 'group:Unterortschaften';
/** Levels of sub-places below a city or village (PlaceNesting.MAX_DEPTH in the backend). */
export const MAX_SUB_PLACE_DEPTH = 2;

/** Level of a node below the groups "Unterortschaften": 0 for a city or village, 1 for a sub-place, 2 below it. */
export const subPlaceLevel = (node) => (node?.key ?? '').split('/').filter((part) => part === SUB_PLACES_GROUP_KEY).length;

/**
 * Places that can take a new sub-place: cities, villages and sub-places of the first level (PlaceNesting in the
 * backend checks the same).
 */
export const canHoldSubPlaces = (node) => node?.type === NODE_TYPE.CITY || node?.type === NODE_TYPE.VILLAGE
    || (node?.type === NODE_TYPE.SITE && subPlaceLevel(node) > 0 && subPlaceLevel(node) < MAX_SUB_PLACE_DEPTH);
const SETTLEMENT_TYPES_FOR_EDIT = SETTLEMENT_TYPES;

const OWN_NOTES_TITLE = 'Eigene Notizen';
// Name of the root folder that the notes area creates itself (NotesDefaults.USER_ROOT_LOOKUP_NAME).
const TECHNICAL_ROOT_NAME = 'Root';

/** Entities with a note; groups, the campaign and folders have none. */
export const hasNoteSlot = (node) => ![NODE_TYPE.GROUP, NODE_TYPE.CAMPAIGN, NODE_TYPE.FOLDER, ...INVENTORY_TYPES].includes(node.type);

/** Entries that open in the middle of the page: notes and the inventories. */
export const isOpenable = (node) => hasNoteSlot(node) || INVENTORY_TYPES.includes(node.type);

/** Own notes and folders: they can be renamed, moved and deleted (recycle bin). */
export const isOwnItem = (node) => node.type === NODE_TYPE.FOLDER || node.type === NODE_TYPE.NOTE;

/** Rows shown in bold: everything that only structures the tree. */
export const WORLD_SECTION_TITLE = Object.freeze({ WORLD: 'Welt', OWN_NOTES: 'Eigene Notizen' });

/**
 * Heading above a root of the World tree: the campaign (entries of the world) and the first own folder start a group,
 * so that the collapsed tree separates the world from the own notes. null: no heading.
 */
export function rootSectionTitle(nodes, index) {
    const node = nodes[index];
    if (node?.type === NODE_TYPE.CAMPAIGN) return WORLD_SECTION_TITLE.WORLD;
    const firstOwn = isOwnItem(node ?? {}) && (index === 0 || !isOwnItem(nodes[index - 1]));
    return firstOwn ? WORLD_SECTION_TITLE.OWN_NOTES : null;
}

export const isContainer = (node) => node.type === NODE_TYPE.GROUP || node.type === NODE_TYPE.FOLDER;

export const typeLabel = (type) => TYPE_LABELS[type] ?? '';

/** Name of the kind of a node: a site shows its type ("Weiler", "Mine"), every other node its type label. */
export const nodeTypeLabel = (node) => (node?.type === NODE_TYPE.SITE && SITE_TYPE_LABELS[node.siteType])
    || typeLabel(node?.type);

// Main groups directly below the world, by the kind of their entries. Colour: theme token --rq-world-<category>-color.
const CATEGORY_BY_CHILD_TYPE = {
    [NODE_TYPE.FACTION]: 'settlements',
    [NODE_TYPE.CLAN]: 'clans',
    [NODE_TYPE.PARTY]: 'parties',
    [NODE_TYPE.NPC]: 'npcs',
    [NODE_TYPE.QUEST]: 'quests',
};

const isMainGroup = (node) => node.type === NODE_TYPE.GROUP && node.owner?.type === NODE_TYPE.CAMPAIGN
    && node.key.split('/').length === 2;

/** Category of a main group ("settlements", "religions" ...), else null. "Shops ohne Ort" has none. */
export function worldCategoryOf(node) {
    if (!isMainGroup(node)) return null;
    if (node.subtype === RELIGION) return 'religions';
    return CATEGORY_BY_CHILD_TYPE[node.childType] ?? null;
}

/**
 * Adds a unique key to every node. Group names repeat ("Shops" in every settlement) and an NPC
 * appears several times (in its clan and in "Alle NPCs"), so the key contains the path.
 */
export function toTreeViewModel(node, parentKey = '', owner = null) {
    if (!node) return null;
    const ownKey = node.type === NODE_TYPE.GROUP ? `group:${node.name}` : `${node.type}:${node.id}`;
    const key = parentKey ? `${parentKey}/${ownKey}` : ownKey;
    // owner: nearest entity above a group (settlement or campaign): new entries of the group belong to it.
    const isGroup = node.type === NODE_TYPE.GROUP;
    const childOwner = isGroup ? owner : { type: node.type, id: node.id };
    return {
        ...node,
        key,
        owner: isGroup ? owner : undefined,
        children: (node.children ?? []).map((child) => toTreeViewModel(child, key, childOwner)),
    };
}

/** Number of entities below a group, shown behind the group name. */
export const countEntities = (node) =>
    (node.children ?? []).reduce((sum, child) => sum + (child.type === NODE_TYPE.GROUP ? countEntities(child) : 1), 0);

// Numbers by value: "2. Kapitel" before "11. Kapitel" (as the server sorts the folders).
const byName = (left, right) => compareLabels(left.name ?? '', right.name ?? '');

/**
 * Folder tree of the notes area (GET /api/folders/tree) as view model: folders first, then notes, each by name.
 * folderPath: ids of the folder and of all folders above it (a folder cannot be moved into itself).
 */
export function toFolderViewModel(folder, parentPath = []) {
    const isRoot = parentPath.length === 0;
    const folderPath = [...parentPath, folder.id];
    const name = isRoot && (!folder.name || folder.name === TECHNICAL_ROOT_NAME) ? OWN_NOTES_TITLE : folder.name;
    return {
        type: NODE_TYPE.FOLDER,
        id: folder.id,
        key: `folder:${folder.id}`,
        name: name || 'Ordner',
        isRoot,
        folderPath,
        children: [
            ...(folder.children ?? []).map((child) => toFolderViewModel(child, folderPath)).sort(byName),
            ...(folder.notes ?? []).map((note) => ({
                type: NODE_TYPE.NOTE,
                id: note.id,
                key: `note:${note.id}`,
                name: note.title,
                noteId: note.id,
                folderPath,
                children: [],
            })).sort(byName),
        ],
    };
}

/** Roots of GET /api/folders/tree: own notes (without faction) and the top folders per faction id. */
export function splitFolderRoots(roots) {
    const own = [];
    const byFaction = new Map();
    (roots ?? []).forEach((root) => {
        if (root.factionId == null) {
            own.push(root);
            return;
        }
        byFaction.set(root.factionId, [...(byFaction.get(root.factionId) ?? []), root]);
    });
    return { own, byFaction };
}

/**
 * Adds the own folders of each faction below the faction node. The path marker makes them ordinary folders
 * (not a root): they can be renamed, moved and put into the recycle bin like every own folder.
 */
export function withFactionFolders(node, byFaction) {
    if (!node) return node;
    const children = (node.children ?? []).map((child) => withFactionFolders(child, byFaction));
    if (node.type !== NODE_TYPE.FACTION || !byFaction.has(node.id)) return { ...node, children };
    const folders = byFaction.get(node.id).map((folder) => toFolderViewModel(folder, [`faction:${node.id}`])).sort(byName);
    return { ...node, children: [...children, ...folders] };
}

/** Faction with a core clan: its role groups stand directly below it. */
/** subtype of "Repräsentanten" and "Mitglieder" of a faction (WorldTreeInteractor.FACTION_PEOPLE). */
export const FACTION_PEOPLE = 'FACTION_PEOPLE';

export const hasCoreClan = (node) => node?.type === NODE_TYPE.FACTION
    && (node.children ?? []).some((child) => child.type === NODE_TYPE.GROUP && child.childType === NODE_TYPE.NPC
        && child.subtype !== FACTION_PEOPLE);

/** All clans of the tree, each once: [{ id, name }] by name. */
export function clansOf(nodes) {
    const clans = new Map();
    indexByKey(nodes).forEach((node) => { if (node.type === NODE_TYPE.CLAN) clans.set(node.id, { id: node.id, name: node.name }); });
    return [...clans.values()].sort(byName);
}

/** All nodes by key (for the multiple selection). */
export function indexByKey(nodes, index = new Map()) {
    (nodes ?? []).forEach((node) => {
        index.set(node.key, node);
        indexByKey(node.children, index);
    });
    return index;
}

/** Ids of the own folders and notes among the nodes, for the recycle bin and for moving. */
export function ownItemIds(nodes) {
    return {
        folderIds: nodes.filter((node) => node.type === NODE_TYPE.FOLDER && !node.isRoot).map((node) => node.id),
        noteIds: nodes.filter((node) => node.type === NODE_TYPE.NOTE).map((node) => node.id),
    };
}

/** A folder can take the items unless it is one of the moved folders or lies inside one of them. */
export function canMoveInto(target, items) {
    if (target?.type !== NODE_TYPE.FOLDER || items.length === 0) return false;
    return items.every((item) => item.type !== NODE_TYPE.FOLDER || !target.folderPath.includes(item.id));
}

const PLACE_TYPES = [...SETTLEMENT_TYPES, NODE_TYPE.CAMPAIGN];
const FACTION_OR_NONE = [NODE_TYPE.FACTION, NODE_TYPE.CAMPAIGN];
const ENTRY_TARGETS = {
    [NODE_TYPE.NPC]: [NODE_TYPE.SHOP, NODE_TYPE.CLAN],
    [NODE_TYPE.SHOP]: PLACE_TYPES,
    [NODE_TYPE.CLAN]: [...PLACE_TYPES, NODE_TYPE.FACTION],
    [NODE_TYPE.QUEST]: PLACE_TYPES,
    [NODE_TYPE.CITY]: FACTION_OR_NONE,
    [NODE_TYPE.VILLAGE]: FACTION_OR_NONE,
    // A site with a site type can be a sub-place of a city, village or sub-place (checked in entryMoveTarget).
    [NODE_TYPE.SITE]: [...BATTLEMAP_PARENT_TYPES, ...FACTION_OR_NONE],
    [NODE_TYPE.BATTLEMAP]: [...BATTLEMAP_PARENT_TYPES, ...FACTION_OR_NONE],
};

/** Entries that can be dragged to another place (same rules as WorldMoveRule in the backend). */
export const isMovableEntry = (node) => Boolean(ENTRY_TARGETS[node.type]);

/**
 * A group stands for its owner when it holds entries of the same kind: "Shops" of a town -> the town,
 * "Städte" of a faction -> the faction. A group of the campaign only when it means "without place"
 * ("Shops ohne Ort", "Ohne Fraktion"): dropped there, the entry loses its settlement or faction.
 */
function groupOwner(group, type) {
    if (group.childType !== type || !group.owner) return null;
    return group.owner.type !== NODE_TYPE.CAMPAIGN || group.subtype === WITHOUT_PLACE ? group.owner : null;
}

/** New place of the dragged entries when they are dropped on the node, or null. */
export function entryMoveTarget(entries, target) {
    if (!target || entries.length === 0) return null;
    const type = entries[0].type;
    if (entries.some((entry) => entry.type !== type) || !isMovableEntry(entries[0])) return null;
    const place = target.type === NODE_TYPE.GROUP ? groupOwner(target, type) ?? target : target;
    if (!ENTRY_TARGETS[type].includes(place.type)) return null;
    // A religion has clans, not settlements.
    if (SETTLEMENT_TYPES.includes(type) && isReligion(place)) return null;
    // Only a hamlet or special place (site type) becomes a sub-place; the backend checks levels and cycles.
    if (type === NODE_TYPE.SITE && BATTLEMAP_PARENT_TYPES.includes(place.type)
        && (entries.some((entry) => !entry.siteType) || (place.type === NODE_TYPE.SITE && !place.siteType))) return null;
    if (entries.some((entry) => entry.type === place.type && entry.id === place.id)) return null;
    return { parentType: place.type, parentId: place.id };
}
