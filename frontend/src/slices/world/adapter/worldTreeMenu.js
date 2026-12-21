// Entries of the context menu in the World tree. Pure function: the page passes the actions.
import {
    BATTLEMAP_PARENT_TYPES, NODE_TYPE, PLACE_ENTRY_TYPES, RELIGION, SETTLEMENT_TYPES, SITE_TYPE, SITE_TYPE_LABELS, SUB_PLACE,
    canHoldSubPlaces,
    hasCoreClan, hasNoteSlot, isEditableEntry, isOwnItem, isReligion,
} from './worldTreeConverter.js';
import { isQuestLine } from './questLineIndex.js';

/** Page of an entity in the rest of the application; quests and clans have only their board. */
const DETAIL_PATHS = {
    [NODE_TYPE.NPC]: (id) => `/npc/${id}`,
    [NODE_TYPE.SHOP]: (id) => `/shops/${id}`,
    [NODE_TYPE.QUEST]: () => '/quests',
    [NODE_TYPE.CLAN]: () => '/clan',
    [NODE_TYPE.PLAYER]: (id) => `/players/${id}`,
    [NODE_TYPE.PARTY]: () => '/players',
};

export const detailPathOf = (node) => DETAIL_PATHS[node.type]?.(node.id) ?? null;

const SEPARATOR = { separator: true };

const NEW_LABELS = {
    [NODE_TYPE.FACTION]: 'Neue Fraktion',
    [NODE_TYPE.CITY]: 'Neue Stadt',
    [NODE_TYPE.VILLAGE]: 'Neues Dorf',
    [NODE_TYPE.SITE]: 'Neuer anderer Ort',
    [NODE_TYPE.BATTLEMAP]: 'Neue Battlemap',
    [NODE_TYPE.SHOP]: 'Neuer Shop',
    [NODE_TYPE.CLAN]: 'Neuer Clan',
    [NODE_TYPE.QUEST]: 'Neue Quest',
};
const IN_SETTLEMENT = [NODE_TYPE.SHOP, NODE_TYPE.CLAN, NODE_TYPE.QUEST];
const NEW_RELIGION = { type: NODE_TYPE.FACTION, parent: null, kind: 'RELIGIOUS' };

export const RELIGIOUS = NEW_RELIGION.kind;

/** kind of a new site that is a hamlet (SiteType HAMLET); the backend gets it as siteType. */
export const HAMLET = SITE_TYPE.HAMLET;

/** kind of a new sub-place: the name dialog asks for its site type (Weiler, Einsiedelei, Mine, Wegkreuzung). */
export const NEW_SUB_PLACE = SUB_PLACE;

/** Choice "Ortstyp" of a new sub-place: every site type (only sites with a type can be sub-places), Weiler first. */
export const SUB_PLACE_TYPE_OPTIONS = Object.values(SITE_TYPE).map((value) => ({ value, label: SITE_TYPE_LABELS[value] }));

/** New places of a faction or without faction: city, village, hamlet (site of type HAMLET), other place. */
function placeOptions(parent) {
    return PLACE_ENTRY_TYPES.flatMap((type) => (type === NODE_TYPE.SITE
        ? [{ type, parent, kind: HAMLET }, { type, parent }]
        : [{ type, parent }]));
}

/** Kinds of new entries on a node and the place they get: [{ type, parent, kind? }]. */
export function newEntryOptions(node) {
    const campaignLevel = (types, parent) => types.map((type) => ({ type, parent }));
    switch (node.type) {
        case NODE_TYPE.CAMPAIGN:
            return [...campaignLevel([NODE_TYPE.FACTION], null), NEW_RELIGION, ...placeOptions(null),
                ...campaignLevel([NODE_TYPE.BATTLEMAP, ...IN_SETTLEMENT], null)];
        case NODE_TYPE.FACTION:
            return isReligion(node) ? [] : placeOptions({ type: node.type, id: node.id });
        case NODE_TYPE.CITY:
        case NODE_TYPE.VILLAGE:
        case NODE_TYPE.SITE: {
            const parent = { type: node.type, id: node.id };
            const subPlace = canHoldSubPlaces(node) ? [{ type: NODE_TYPE.SITE, parent, kind: NEW_SUB_PLACE }] : [];
            return [...campaignLevel(IN_SETTLEMENT, parent), ...subPlace, ...campaignLevel([NODE_TYPE.BATTLEMAP], parent)];
        }
        case NODE_TYPE.BATTLEMAP:
            return campaignLevel(IN_SETTLEMENT, { type: node.type, id: node.id });
        case NODE_TYPE.GROUP: {
            if (node.childType === NODE_TYPE.FACTION) return node.subtype === RELIGION ? [NEW_RELIGION] : campaignLevel([NODE_TYPE.FACTION], null);
            if (SETTLEMENT_TYPES.includes(node.childType)) {
                // "Weiler" (siteType HAMLET): new hamlets; the group stands for its faction or for "without faction".
                const kind = node.siteType ? { kind: node.siteType } : {};
                // "Unterortschaften" of a city, village or sub-place: new sub-places of that place.
                if (node.subtype === SUB_PLACE) return [{ type: NODE_TYPE.SITE, parent: node.owner, kind: NEW_SUB_PLACE }];
                // "Städte" of a faction: new cities of the faction; "Ohne Fraktion": all kinds of places without faction.
                if (node.owner?.type === NODE_TYPE.FACTION) return [{ type: node.childType, parent: node.owner, ...kind }];
                // "Battlemaps" of a city, village or other place: new battlemaps of that place.
                if (BATTLEMAP_PARENT_TYPES.includes(node.owner?.type)) return campaignLevel([node.childType], node.owner);
                if (node.childType === NODE_TYPE.CITY && !node.siteType) return placeOptions(null);
                return [{ type: node.childType, parent: null, ...kind }];
            }
            if (!IN_SETTLEMENT.includes(node.childType)) return [];
            const inSettlement = node.owner && node.owner.type !== NODE_TYPE.CAMPAIGN;
            return campaignLevel([node.childType], inSettlement ? node.owner : null);
        }
        default:
            return [];
    }
}

const NEW_HAMLET = 'Neuer Weiler';
const NEW_SUB_PLACE_LABEL = 'Neue Unterortschaft';

/** Title of the name dialog of a new entry. */
export function newEntryTitle(type, kind) {
    if (kind === RELIGIOUS) return 'Neue Religion';
    if (kind === NEW_SUB_PLACE) return NEW_SUB_PLACE_LABEL;
    return kind === HAMLET ? NEW_HAMLET : NEW_LABELS[type];
}

function newEntryLabel(type, parent, kind) {
    if (kind === RELIGIOUS) return 'Neue Religion';
    if (kind === NEW_SUB_PLACE) return NEW_SUB_PLACE_LABEL;
    const label = kind === HAMLET ? NEW_HAMLET : NEW_LABELS[type];
    if (parent || type === NODE_TYPE.FACTION) return label;
    if (type === NODE_TYPE.BATTLEMAP) return `${label} (ohne Ortschaft)`;
    return SETTLEMENT_TYPES.includes(type) ? `${label} (ohne Fraktion)` : `${label} (ohne Ort)`;
}

function createItems(node, actions) {
    const items = newEntryOptions(node).map(({ type, parent, kind }) => ({
        id: `new-${type}${kind ? `-${kind}` : ''}`,
        label: newEntryLabel(type, parent, kind),
        onSelect: () => actions.createEntry(type, parent, kind),
    }));
    if (node.type === NODE_TYPE.SHOP || node.type === NODE_TYPE.CLAN) {
        items.push({
            id: 'randomNpc',
            label: node.type === NODE_TYPE.SHOP ? 'Neuer NPC hier (zufällig)' : 'Neues Mitglied (zufälliger NPC)',
            onSelect: () => actions.createRandomNpc(node),
        });
    }
    if (isQuestLine(node)) {
        items.push(
            { id: 'questLineOrder', label: 'Reihenfolge bearbeiten', onSelect: () => actions.editQuestLine(node) },
            { id: 'questLineIndex', label: 'Indexnotiz schreiben', onSelect: () => actions.writeQuestLineIndex(node) },
        );
    }
    if (node.type === NODE_TYPE.FACTION) {
        items.push({ id: 'factionFolder', label: 'Neuer Ordner', onSelect: () => actions.newFactionFolder(node) });
        items.push(hasCoreClan(node)
            ? { id: 'releaseCoreClan', label: 'Kern-Clan lösen', onSelect: () => actions.releaseCoreClan(node) }
            : { id: 'mergeClan', label: 'Clan zusammenführen …', onSelect: () => actions.mergeClan(node) });
    }
    if (node.type === NODE_TYPE.GROUP && node.childType === NODE_TYPE.NPC) {
        items.push({ id: 'generator', label: 'Neuer NPC im Generator', onSelect: () => actions.navigate('/generator') });
    }
    return items;
}

function singleItems(node, actions) {
    const items = [];
    if (hasNoteSlot(node)) {
        items.push({ id: 'open', label: node.type === NODE_TYPE.NOTE ? 'Öffnen' : 'Notiz öffnen', onSelect: () => actions.open(node) });
        items.push({ id: 'wikiLink', label: 'Wiki-Link kopieren', onSelect: () => actions.copyWikiLink(node) });
    }
    const detailPath = detailPathOf(node);
    if (detailPath) {
        const label = node.type === NODE_TYPE.QUEST ? 'Questboard öffnen'
            : node.type === NODE_TYPE.CLAN ? 'Clan-Seite öffnen'
                : node.type === NODE_TYPE.PARTY ? 'Spielerseite öffnen' : 'Detailseite öffnen';
        items.push({ id: 'detail', label, onSelect: () => actions.navigate(detailPath) });
    }
    if (node.type === NODE_TYPE.FOLDER) {
        items.push({ id: 'newNote', label: 'Neue Notiz', onSelect: () => actions.newNote(node) });
        items.push({ id: 'newFolder', label: 'Neuer Ordner', onSelect: () => actions.newFolder(node) });
    }
    const creation = createItems(node, actions);
    if (creation.length) items.push(SEPARATOR, ...creation);
    if (node.children?.length) {
        items.push(
            SEPARATOR,
            { id: 'expandAll', label: 'Alles darunter aufklappen', onSelect: () => actions.expandAll(node) },
            { id: 'collapseAll', label: 'Zusammenklappen', onSelect: () => actions.collapseAll(node) },
        );
    }
    if (isEditableEntry(node)) {
        items.push(
            SEPARATOR,
            { id: 'renameEntry', label: 'Umbenennen', shortcut: 'F2', onSelect: () => actions.renameEntry(node) },
            { id: 'deleteEntry', label: 'Löschen', danger: true, onSelect: () => actions.deleteEntry(node) },
        );
    }
    if (node.type === NODE_TYPE.CAMPAIGN) {
        items.push(SEPARATOR, { id: 'deleteWorld', label: 'Welt löschen …', danger: true, onSelect: () => actions.deleteWorld(node) });
    }
    if (isOwnItem(node) && !node.isRoot) {
        items.push(
            SEPARATOR,
            { id: 'rename', label: 'Umbenennen', shortcut: 'F2', onSelect: () => actions.rename(node) },
            { id: 'trash', label: 'In den Papierkorb', shortcut: 'Entf', danger: true, onSelect: () => actions.trash([node]) },
        );
    }
    return items[0]?.separator ? items.slice(1) : items;
}

const ignoredLabel = (count) => (count === 1
    ? '1 Eintrag der Welt bleibt unverändert'
    : `${count} Einträge der Welt bleiben unverändert`);

const ownItemsLabel = (count) => (count === 1 ? '1 eigenes Element in den Papierkorb' : `${count} eigene Elemente in den Papierkorb`);

function multipleItems(nodes, actions) {
    const ownItems = nodes.filter((node) => isOwnItem(node) && !node.isRoot);
    const ignored = nodes.length - ownItems.length;
    return [
        {
            id: 'trash',
            label: ownItemsLabel(ownItems.length),
            shortcut: 'Entf',
            danger: true,
            disabled: ownItems.length === 0,
            onSelect: () => actions.trash(ownItems),
        },
        ...(ignored > 0 ? [{ id: 'ignored', label: ignoredLabel(ignored), disabled: true, onSelect: () => {} }] : []),
        SEPARATOR,
        { id: 'clearSelection', label: 'Auswahl aufheben', shortcut: 'Esc', onSelect: actions.clearSelection },
    ];
}

/** Menu for one node, or for the multiple selection when more than one node is selected. */
export function worldTreeMenuItems(nodes, actions) {
    return nodes.length > 1 ? multipleItems(nodes, actions) : singleItems(nodes[0], actions);
}

export function menuTitleOf(nodes) {
    return nodes.length > 1 ? `${nodes.length} Elemente ausgewählt` : nodes[0]?.name;
}
