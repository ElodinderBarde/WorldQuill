// Building flags for the Map Maker stamps: the building flags and special symbols of the map markers
// (world/usecase/buildingFlagCatalog.js), so both use the same keys. A stamp may carry one of these keys
// (buildingFlag), so the generation finds a building for a shop type; older keys stay for existing stamps
// (PURPOSE_ALIASES). Without "battlemap": a battlemap is a place of its own, not a building of a map.
import {
    SHOP_BUILDINGS, SHOP_TYPE_BUILDINGS, SPECIAL_SYMBOLS, MAP_BUILDINGS,
} from '../../world/usecase/buildingFlagCatalog.js';

const NOT_A_STAMP = new Set(['battlemap']);

const byLabel = (left, right) => left.label.localeCompare(right.label, 'de', { sensitivity: 'base' });

export const BUILDING_FLAGS = [...SHOP_BUILDINGS, ...MAP_BUILDINGS, ...SHOP_TYPE_BUILDINGS, ...SPECIAL_SYMBOLS]
    .filter((flag) => !NOT_A_STAMP.has(flag.key))
    .map(({ key, label }) => ({ key, label }))
    .toSorted(byLabel);

const LABELS = new Map(BUILDING_FLAGS.map((flag) => [flag.key, flag.label]));

export const buildingFlagLabel = (key) => LABELS.get(key) ?? key;
