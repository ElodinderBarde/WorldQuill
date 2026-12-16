// Room program of the interior generator: which rooms a building type has and which furniture each room gets.
// Furniture names are the "things" of the interior stamps (keys "in-<thing>-<n>", tools/map-assets/interiorStamps.mjs);
// an entry "shelf-3" means exactly that stamp. Pure data and functions.

import { INTERIOR_SHOP_TYPES } from '../interiorSets.js';

/** Building type without shop: a dwelling. */
export const DWELLING = 'wohnhaus';

export const ROOM_KIND = Object.freeze({
    MAIN: 'MAIN', KITCHEN: 'KITCHEN', STORAGE: 'STORAGE', BEDROOM: 'BEDROOM', OFFICE: 'OFFICE', WORKSHOP: 'WORKSHOP',
});

const MAIN_WEIGHT = 3;

/**
 * Furniture of a room. wall: against a wall (picture top to the wall); counters: parallel to a wall with space behind;
 * tables: in the room with seats around; onTable: small things on the tables; rugs: under everything;
 * center: free-standing; scatter: corners and gaps. floor: id of a pattern preset (backgroundPatterns.js).
 */
const SECONDARY_ROOMS = {
    [ROOM_KIND.KITCHEN]: {
        label: 'Küche', weight: 1.2, floor: 'flagstones',
        wall: ['hearth', 'stove', 'oven', 'shelf-4', 'sink'], tables: ['tablesquare'], seats: ['stool'],
        onTable: ['pot', 'breadbasket', 'jug'], scatter: ['barrel', 'sack', 'bucket', 'woodpile'],
    },
    [ROOM_KIND.STORAGE]: {
        label: 'Lager', weight: 1, floor: 'rough',
        wall: ['shelf', 'barrelrack', 'shelf'], scatter: ['barrel', 'crate', 'sack', 'crate', 'barrel', 'chest', 'sack'],
    },
    [ROOM_KIND.BEDROOM]: {
        label: 'Schlafkammer', weight: 1, floor: 'planks',
        wall: ['bed', 'wardrobe', 'chest'], rugs: ['rug'], scatter: ['candelabra'],
    },
    [ROOM_KIND.OFFICE]: {
        label: 'Schreibstube', weight: 0.8, floor: 'parquet',
        wall: ['shelf-8', 'chest'], tables: ['desk'], seats: ['chair'], onTable: ['books', 'scroll', 'candle'], rugs: ['rug'],
    },
    [ROOM_KIND.WORKSHOP]: {
        label: 'Werkstatt', weight: 1.4, floor: 'rough',
        wall: ['shelf', 'workbench'], center: ['workbench'], scatter: ['crate', 'barrel', 'woodpile'],
    },
};

const DWELLING_MAIN = {
    label: 'Stube', floor: 'planks',
    wall: ['fireplace', 'shelf', 'chest'], tables: ['tableround'], seats: ['chair'], onTable: ['candle', 'jug'], rugs: ['rug'],
    scatter: ['woodpile'],
};

const MAIN_LABELS = {
    taverne: 'Schankraum', restaurant: 'Gastraum', mensa: 'Speisesaal', kirche: 'Kirchenschiff', bibliothek: 'Lesesaal',
    schmied: 'Schmiede', waffenschmied: 'Schmiede', ruestungsschmied: 'Schmiede', kaserne: 'Mannschaftsraum', stallung: 'Stall',
    theater: 'Saal', schule: 'Schulzimmer', badehaus: 'Baderaum', lazarett: 'Krankensaal', rathaus: 'Ratssaal',
    bank: 'Schalterhalle', spielhalle: 'Spielsaal', brauerei: 'Sudhaus', universitaetstrakt: 'Hörsaal',
};

const HOSPITALITY = ['taverne', 'restaurant', 'mensa', 'brauerei', 'spielhalle', 'freudenhaus', 'badehaus', 'massagehaus'];
const CRAFTS = ['schmied', 'waffenschmied', 'ruestungsschmied', 'schneider', 'stofferei', 'tischler', 'zimmermann', 'toepferei',
    'schuster', 'lederer', 'baeckerei', 'metzgerei', 'barbier'];
const OFFICES = ['bank', 'rathaus', 'bibliothek', 'schule', 'universitaetstrakt', 'kirche', 'lazarett', 'theater'];

const K = ROOM_KIND;
/** Secondary rooms in the order of importance; the room count takes the first ones. */
const PROGRAMS = [
    [HOSPITALITY, [K.KITCHEN, K.STORAGE, K.BEDROOM, K.BEDROOM, K.OFFICE]],
    [CRAFTS, [K.STORAGE, K.WORKSHOP, K.BEDROOM, K.KITCHEN]],
    [OFFICES, [K.OFFICE, K.STORAGE, K.OFFICE, K.KITCHEN]],
    [['kaserne'], [K.KITCHEN, K.STORAGE, K.OFFICE, K.BEDROOM]],
    [['stallung'], [K.STORAGE, K.BEDROOM]],
    [[DWELLING], [K.KITCHEN, K.BEDROOM, K.BEDROOM, K.STORAGE]],
];
const SHOP_PROGRAM = [K.STORAGE, K.OFFICE, K.BEDROOM, K.KITCHEN];

/** Maximal number of rooms of the building type (main room included). */
export const maxRoomsOf = (buildingType) => 1 + secondaryKinds(buildingType).length;

function secondaryKinds(buildingType) {
    return PROGRAMS.find(([types]) => types.includes(buildingType))?.[1] ?? SHOP_PROGRAM;
}

/** Building types for the dialog: dwelling and every shop type with an interior set. { key, label } */
export const BUILDING_TYPES = [
    { key: DWELLING, label: 'Wohnhaus' },
    ...INTERIOR_SHOP_TYPES.map(({ key, label }) => ({ key, label })),
];

export const buildingTypeLabel = (key) => BUILDING_TYPES.find((type) => type.key === key)?.label ?? key;

const thingOf = (entry) => entry.replace(/-\d+$/, '');

const WALL = new Set(['shelf', 'scalecounter', 'wardrobe', 'hearth', 'fireplace', 'stove', 'oven', 'sink', 'weaponrack',
    'armourstand', 'barrelrack', 'barrelside', 'mugrow', 'bed', 'bunkbed', 'cot', 'hospitalbed', 'strawbed', 'trough', 'meatrack',
    'tanningrack', 'altar', 'stage', 'brewvat', 'forge', 'chest', 'displaycase', 'throne']);
const COUNTERS = new Set(['counter']);
const SEATS = new Set(['chair', 'stool', 'bench', 'armchair', 'cushion']);
const TABLES = new Set(['tableround', 'tableoval', 'tablelong', 'tablesquare', 'tablesmall', 'gamblingtable', 'desk', 'schooldesk',
    'maptable', 'butcherblock']);
const ON_TABLE = new Set(['plate', 'mug', 'goblet', 'bottle', 'jug', 'candle', 'cheese', 'roast', 'breadbasket', 'fruit', 'dice',
    'cards', 'coins', 'books', 'scroll', 'potions', 'pot']);
const RUGS = new Set(['rug', 'furrug']);
const SCATTER = new Set(['barrel', 'crate', 'sack', 'bucket', 'woodpile', 'cage', 'brazier', 'candelabra', 'vase', 'haybale']);
// Hanging lights and structure: the generator sets doors as lines and has no stairs (one level).
const SKIPPED = new Set(['door', 'stairs', 'chandelier', 'lantern', 'torch']);

/** Sorts the entries of a shop set into the furniture groups of a room. */
function furnitureOfSet(entries) {
    const groups = { wall: [], counters: [], tables: [], seats: [], onTable: [], rugs: [], center: [], scatter: [] };
    entries.forEach((entry) => {
        const thing = thingOf(entry);
        if (SKIPPED.has(thing)) return;
        if (COUNTERS.has(thing)) groups.counters.push(entry);
        else if (WALL.has(thing)) groups.wall.push(entry);
        else if (SEATS.has(thing)) groups.seats.push(entry);
        else if (TABLES.has(thing)) groups.tables.push(entry);
        else if (ON_TABLE.has(thing)) groups.onTable.push(entry);
        else if (RUGS.has(thing)) groups.rugs.push(entry);
        else if (SCATTER.has(thing)) groups.scatter.push(entry);
        else groups.center.push(entry);
    });
    return groups;
}

const MAIN_FLOORS = { kirche: 'stone-tiles', bank: 'parquet', rathaus: 'parquet', bibliothek: 'parquet', stallung: 'rough',
    schmied: 'flagstones', waffenschmied: 'flagstones', ruestungsschmied: 'flagstones', badehaus: 'light-tiles', lazarett: 'light-tiles' };

function mainRoomOf(buildingType) {
    if (buildingType === DWELLING) return { kind: K.MAIN, weight: MAIN_WEIGHT, ...DWELLING_MAIN };
    const set = INTERIOR_SHOP_TYPES.find((type) => type.key === buildingType);
    return {
        kind: K.MAIN,
        weight: MAIN_WEIGHT,
        label: MAIN_LABELS[buildingType] ?? 'Verkaufsraum',
        floor: MAIN_FLOORS[buildingType] ?? 'planks',
        ...furnitureOfSet(set?.entries ?? []),
    };
}

const EMPTY_FURNITURE = { wall: [], counters: [], tables: [], seats: [], onTable: [], rugs: [], center: [], scatter: [] };

/** Rooms of the building, main room first: [{ kind, label, weight, floor, wall, counters, tables, ... }]. */
export function roomProgram(buildingType, roomCount) {
    const secondary = secondaryKinds(buildingType).slice(0, Math.max(0, roomCount - 1))
        .map((kind) => ({ ...EMPTY_FURNITURE, kind, ...SECONDARY_ROOMS[kind] }));
    return [{ ...EMPTY_FURNITURE, ...mainRoomOf(buildingType) }, ...secondary];
}
