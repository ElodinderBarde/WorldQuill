// Chain of selection lists "Notiz hinzufügen": always from top to bottom, e.g.
// Ortschaft -> Art (Shops) -> Shop-Typ -> Shop -> NPC, or Clan -> NPC, or Fraktion, or Eigener Ordner.
// Pure function over the view model of the World tree; the deepest chosen entry is the target of the note.
import { NODE_TYPE, indexByKey } from './worldTreeConverter.js';

export const AREA = { FACTION: 'faction', SETTLEMENT: 'settlement', CLAN: 'clan', QUEST: 'quest', FOLDER: 'folder' };

const AREA_OPTIONS = [
    { value: AREA.FACTION, label: 'Fraktion' },
    { value: AREA.SETTLEMENT, label: 'Ortschaft' },
    { value: AREA.CLAN, label: 'Clan' },
    { value: AREA.QUEST, label: 'Quest' },
    { value: AREA.FOLDER, label: 'Eigener Ordner' },
];

const WITHOUT_TYPE = 'Ohne Typ';
const SETTLEMENT_KINDS = [NODE_TYPE.SHOP, NODE_TYPE.CLAN, NODE_TYPE.QUEST];
const byLabel = (left, right) => left.label.localeCompare(right.label, 'de', { sensitivity: 'base' });

/** One option per entity (an NPC or clan appears more than once in the tree). */
function entityOptions(nodes) {
    const unique = new Map();
    nodes.forEach((node) => {
        const id = `${node.type}:${node.id}`;
        if (!unique.has(id)) unique.set(id, { value: id, label: node.name ?? '-', node });
    });
    return [...unique.values()].sort(byLabel);
}

/** NPCs below a shop or clan, also inside the role groups of a clan. */
const npcsBelow = (node) => (node?.children ?? []).flatMap((child) => {
    if (child.type === NODE_TYPE.NPC) return [child];
    return child.type === NODE_TYPE.GROUP ? npcsBelow(child) : [];
});

const folderOptions = (folders) => folders.map((folder) => ({
    value: `${NODE_TYPE.FOLDER}:${folder.id}`,
    label: `${' '.repeat(folder.folderPath.length - 1)}${folder.name}`,
    node: folder,
}));

/**
 * @param nodes   view model of the tree (campaign and own folders)
 * @param choices chosen value per level ('' = nothing chosen)
 * @returns {{ levels: Array<{ label, options, value }>, target: node | null }}
 *          target: deepest chosen entity, or a folder (then a new own note goes into it)
 */
export function buildNoteCascade(nodes, choices) {
    const all = [...indexByKey(nodes).values()];
    const ofType = (...types) => all.filter((node) => types.includes(node.type));
    const levels = [];
    let target = null;

    const choose = (label, options) => {
        const wanted = choices[levels.length] ?? '';
        const chosen = options.find((option) => option.value === wanted) ?? null;
        levels.push({ label, options, value: chosen ? wanted : '' });
        return chosen;
    };
    const chooseEntity = (label, entityNodes) => {
        const chosen = choose(label, entityOptions(entityNodes));
        if (chosen) target = chosen.node;
        return chosen?.node ?? null;
    };
    const chooseMember = (place) => {
        const members = npcsBelow(place);
        if (members.length > 0) chooseEntity('NPC', members);
    };

    const area = choose('Bereich', AREA_OPTIONS);
    switch (area?.value) {
        case AREA.FACTION:
            chooseEntity('Fraktion', ofType(NODE_TYPE.FACTION));
            break;
        case AREA.SETTLEMENT: {
            const settlement = chooseEntity('Ortschaft', ofType(NODE_TYPE.CITY, NODE_TYPE.VILLAGE, NODE_TYPE.SITE, NODE_TYPE.BATTLEMAP));
            const groups = (settlement?.children ?? []).filter((child) => SETTLEMENT_KINDS.includes(child.childType));
            if (!settlement || groups.length === 0) break;
            const kind = choose('Art', groups.map((group) => ({ value: group.childType, label: group.name, node: group })));
            if (kind?.value === NODE_TYPE.SHOP) {
                const shops = kind.node.children;
                const types = [...new Set(shops.map((shop) => shop.subtype ?? WITHOUT_TYPE))]
                    .map((type) => ({ value: type, label: type })).sort(byLabel);
                const shopType = choose('Shop-Typ', types);
                if (shopType) chooseMember(chooseEntity('Shop', shops.filter((shop) => (shop.subtype ?? WITHOUT_TYPE) === shopType.value)));
            } else if (kind?.value === NODE_TYPE.CLAN) {
                chooseMember(chooseEntity('Clan', kind.node.children));
            } else if (kind?.value === NODE_TYPE.QUEST) {
                chooseEntity('Quest', kind.node.children);
            }
            break;
        }
        case AREA.CLAN:
            chooseMember(chooseEntity('Clan', ofType(NODE_TYPE.CLAN)));
            break;
        case AREA.QUEST:
            chooseEntity('Quest', ofType(NODE_TYPE.QUEST));
            break;
        case AREA.FOLDER: {
            const folder = choose('Ordner', folderOptions(ofType(NODE_TYPE.FOLDER)));
            target = folder?.node ?? null;
            break;
        }
        default:
            break;
    }
    return { levels, target };
}

/** New choices after a change on one level: the levels below start again. */
export const changeChoice = (choices, levelIndex, value) => [...choices.slice(0, levelIndex), value];
