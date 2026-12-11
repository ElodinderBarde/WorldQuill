// Typical interior stamps per shop type. The library sorts the stamps that fit a chosen shop type to the front; it hides
// nothing. The stamps come from tools/map-assets/interiorStamps.mjs (keys "in-<thing>-<n>", in the database with the
// prefix "system-"). An entry is a thing ("shelf": every shelf) or one stamp ("shelf-3": the book shelf).

const SYSTEM_PREFIX = 'system-';
const INTERIOR_PREFIX = 'in-';

/** No shop type chosen: the library keeps its order. */
export const ALL_SHOP_TYPES = '';

/**
 * Key of a shop type name, the same rule as the backend (ShopTypeMatch.key) and the admin slice (stampKey): lower case,
 * umlauts as ae/oe/ue/ss, every other sign as one underscore.
 */
export function shopTypeKey(name) {
    return (name ?? '').toLowerCase()
        .replaceAll('ä', 'ae').replaceAll('ö', 'oe').replaceAll('ü', 'ue').replaceAll('ß', 'ss')
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '');
}

const TABLES = ['tableround', 'tableoval', 'tablelong', 'tablesquare'];
const LIGHTS = ['candle', 'candelabra', 'chandelier', 'lantern'];
const TABLEWARE = ['plate', 'mug', 'goblet', 'bottle', 'jug'];
const STORAGE = ['barrel', 'crate', 'sack'];
const SHOP_COUNTER = ['counter-1', 'counter-2', 'counter-3', 'counter-4', 'scalecounter'];
const FORGE = ['forge', 'anvil', 'grindstone', 'woodpile', 'bucket'];
const STUDY = ['desk', 'lectern', 'books', 'scroll', 'shelf-3', 'shelf-8'];

const SETS = [
    ['Taverne', ['counter', 'barrel', 'barrelside', 'barrelrack', 'mugrow', 'shelf-1', 'chair', 'stool', 'bench', ...TABLES, 'hearth', 'fireplace',
        'woodpile', ...LIGHTS, 'torch', ...TABLEWARE, 'cheese', 'roast', 'breadbasket', 'dice', 'cards', 'rug-5', 'furrug-1', 'crate', 'sack', 'stairs', 'door']],
    ['Restaurant', [...TABLES, 'tablesmall', 'chair', 'bench', 'armchair', ...TABLEWARE, 'roast', 'cheese', 'breadbasket', 'fruit', 'vase', 'candle',
        'candelabra', 'chandelier', 'stove', 'oven', 'pot', 'sink', 'shelf-4', 'counter', 'rug', 'door']],
    ['Schmied', [...FORGE, 'workbench-1', 'weaponrack', 'armourstand', 'barrel-3', 'crate', 'chest-1', 'brazier', 'door']],
    ['Waffenschmied', ['weaponrack', ...FORGE, 'dummy', ...SHOP_COUNTER, 'chest-1', 'crate', 'door']],
    ['Rüstungsschmied', ['armourstand', ...FORGE, 'weaponrack-2', 'workbench-2', 'mannequin', ...SHOP_COUNTER, 'chest-1', 'door']],
    ['Bibliothek', [...STUDY, 'maptable', 'tablelong', 'chair', 'armchair', 'candle', 'candelabra', 'chandelier', 'rug', 'stairs']],
    ['Kräuterhaus', ['shelf-7', 'alchemy-1', 'cauldron-1', 'pot', 'sack-2', 'potions', 'bottle', 'scalecounter', 'tablesquare', 'hearth-1', 'candle', 'fruit']],
    ['Apotheke', ['shelf-2', 'shelf-7', ...SHOP_COUNTER, 'potions', 'alchemy-1', 'displaycase-2', 'books', 'desk', 'bottle']],
    ['Trankbrauer', ['alchemy', 'cauldron', 'shelf-2', 'shelf-7', 'potions', 'bottle', 'books-2', 'brazier', 'candle', 'chest']],
    ['Bank', ['chest-4', 'chest-2', 'coins', ...SHOP_COUNTER, 'desk', 'displaycase-1', 'armchair-3', 'rug-2', 'chandelier-2', 'lantern', 'door-2']],
    ['Kirche', ['altar', 'pew', 'lectern', 'candelabra', 'candle-3', 'chandelier-2', 'brazier', 'rug-5', 'rug-2', 'books-2', 'goblet', 'vase', 'door-2']],
    ['Badehaus', ['bathtub', 'washtub', 'bucket', 'massagebench', 'bench', 'cushion', 'shelf-9', 'brazier', 'stove', 'sink', 'vase']],
    ['Massagehaus', ['massagebench', 'divan', 'cushion', 'rug-6', 'bathtub-2', 'washtub', 'shelf-9', 'brazier', 'candle', 'vase']],
    ['Barbier', ['barberchair', 'sink', 'washtub', 'bucket', 'shelf-9', 'bench', 'stool', 'chair', 'counter-2', 'candle']],
    ['Lazarett', ['hospitalbed', 'cot', 'bed-1', 'bunkbed', 'alchemy-1', 'shelf-2', 'shelf-7', 'potions', 'washtub', 'bucket', 'desk', 'stool', 'chest-1', 'lantern']],
    ['Schneider', ['workbench-3', 'mannequin', 'spinningwheel', 'loom', 'shelf-6', 'counter-2', 'chair', 'stool', 'sack', 'rug']],
    ['Stofferei', ['shelf-6', 'loom', 'spinningwheel', 'workbench-3', 'mannequin', ...SHOP_COUNTER, 'crate', 'sack', 'rug']],
    ['Juwelier', ['displaycase-1', ...SHOP_COUNTER, 'chest-4', 'chest-2', 'coins', 'desk', 'armchair', 'candelabra', 'lantern', 'rug-2']],
    ['Spielhalle', ['gamblingtable', 'dice', 'cards', 'coins', 'tableround', 'chair', 'stool', 'counter', 'barrel', 'mug', 'chandelier', 'lantern', 'rug']],
    ['Theater', ['stage', 'pew', 'bench', 'chair', 'armchair', 'chandelier', 'candelabra', 'candle-3', 'rug-5', 'door-2']],
    ['Kaserne', ['bunkbed', 'cot', 'strawbed', 'weaponrack', 'armourstand', 'dummy', 'tablelong', 'bench', 'chest-1', 'maptable', 'hearth', 'woodpile',
        'barrel', 'crate', 'torch', 'lantern']],
    ['Bäckerei', ['oven', 'shelf-5', 'breadbasket', 'sack-1', 'sack', ...SHOP_COUNTER, 'tablesquare', 'woodpile', 'barrel-3', 'crate']],
    ['Metzgerei', ['butcherblock', 'meatrack', ...SHOP_COUNTER, 'roast', 'hearth-2', 'barrel', 'bucket', 'crate', 'sink']],
    ['Brauerei', ['brewvat', 'barrel', 'barrelside', 'barrelrack', 'sack-2', 'crate', 'stove', 'bucket', 'mugrow', 'mug', 'counter']],
    ['Weinladen', ['barrelrack', 'barrelside', 'barrel', 'shelf-1', 'bottle', 'goblet', 'jug', ...SHOP_COUNTER, 'crate-3', 'tablesmall', 'chair', 'candle']],
    ['Magische Gegenstände', ['displaycase-2', 'shelf-2', 'shelf-8', 'potions', 'alchemy-2', 'cauldron-2', 'books', 'scroll', 'chest-3', 'cage', 'lectern',
        'candelabra', 'rug-6']],
    ['Gemischwarenladen', [...SHOP_COUNTER, 'shelf', ...STORAGE, 'chest', 'fruit', 'breadbasket', 'jug', 'bucket', 'lantern']],
    ['Schule', ['schooldesk', ...STUDY, 'bench', 'chair', 'stool', 'candle']],
    ['Universitätstrakt', [...STUDY, 'maptable', 'alchemy-1', 'schooldesk', 'tablelong', 'chair', 'armchair', 'candelabra', 'chandelier']],
    ['Mensa', ['tablelong', 'bench', 'counter', 'stove', 'pot', 'cauldron-1', 'oven', 'sink', 'plate', 'mug', 'jug', 'breadbasket', 'barrel', 'shelf-4']],
    ['Rathaus', ['desk', 'tablelong', 'maptable', 'armchair', 'chair', 'throne', 'shelf-8', 'chest-4', 'lectern', 'rug-2', 'chandelier', 'candelabra', 'door-2']],
    ['Freudenhaus', ['bed-4', 'bed-5', 'divan', 'cushion', 'rug', 'furrug', 'bathtub-2', 'shelf-9', 'wardrobe', 'armchair', 'counter', 'goblet', 'bottle',
        'candle', 'candelabra']],
    ['Stallung', ['trough', 'haybale', 'strawbed', 'bucket', 'barrel-3', 'sack-2', 'crate', 'workbench-2', 'chest-1', 'lantern']],
    ['Tischler', ['workbench-1', 'woodpile', 'crate', 'chair', 'stool', 'tablesquare', 'chest', 'wardrobe', 'barrel']],
    ['Zimmermann', ['workbench-1', 'woodpile', 'crate', 'stairs-2', 'door', 'barrel', 'bench', 'sack']],
    ['Töpferei', ['potterywheel', 'shelf-4', 'jug', 'vase', 'oven', 'bucket', 'sink', 'crate', 'counter-2', 'tablesquare']],
    ['Parfümerie', ['shelf-9', 'displaycase', ...SHOP_COUNTER, 'alchemy-1', 'potions', 'vase', 'tablesmall', 'armchair', 'cushion', 'rug-6']],
    ['Schuster', ['shelf-10', 'workbench-2', 'counter-2', 'stool', 'chair', 'crate']],
    ['Lederer', ['tanningrack', 'workbench-2', 'shelf-10', 'barrel', 'washtub', 'bucket', 'crate', 'furrug', 'counter-2']],
    ['Schwarzmarkt', ['crate', 'sack', 'chest', 'cage', 'displaycase-2', 'coins', 'potions', 'scroll', 'weaponrack', 'tablesquare', 'stool', 'barrel', 'lantern']],
    ['Pfandleihe', [...SHOP_COUNTER, 'displaycase', 'chest', 'coins', 'shelf', 'wardrobe', 'weaponrack', 'armourstand', 'desk', 'crate']],
    ['Schatzladen', ['chest-3', 'chest-2', 'displaycase', 'coins', ...SHOP_COUNTER, 'shelf-8', 'armourstand', 'weaponrack', 'cage', 'candelabra', 'lantern', 'rug']],
];

/** Shop types with an interior set, sorted by label: { key, label, entries }. */
export const INTERIOR_SHOP_TYPES = SETS
    .map(([label, entries]) => ({ key: shopTypeKey(label), label, entries: [...new Set(entries)] }))
    .sort((a, b) => a.label.localeCompare(b.label, 'de'));

const byKey = new Map(INTERIOR_SHOP_TYPES.map((shopType) => [shopType.key, shopType]));

export const shopTypeLabel = (key) => byKey.get(key)?.label ?? key;

const plainKey = (asset) => {
    const key = asset.key ?? '';
    return key.startsWith(SYSTEM_PREFIX) ? key.slice(SYSTEM_PREFIX.length) : key;
};

const matchesEntry = (key, entry) => {
    const stamp = INTERIOR_PREFIX + entry;
    return key === stamp || key.startsWith(`${stamp}-`);
};

/** True when the asset is a typical interior stamp of the shop type, or a stamp with the shop type as building flag. */
export function fitsShopType(asset, shopTypeKeyValue) {
    const shopType = byKey.get(shopTypeKeyValue);
    if (!shopType) return false;
    if (asset.buildingFlag === shopType.key) return true;
    const key = plainKey(asset);
    return shopType.entries.some((entry) => matchesEntry(key, entry));
}

/**
 * Splits the assets into the ones that fit the shop type and the rest. Both keep the order of the library (the order
 * of the user). Without a known shop type every asset is in the rest.
 */
export function orderByShopType(assets, shopTypeKeyValue) {
    const matching = [];
    const rest = [];
    assets.forEach((asset) => (fitsShopType(asset, shopTypeKeyValue) ? matching : rest).push(asset));
    return { matching, rest };
}
