// Interiors for the buildings of a town map: one new map (type Interieur) per building stamp, generated with the
// interior generator. Pure functions; the dialog loads the assets and creates the maps through the API.

import { applyTypeDefaults, MAX_NAME_LENGTH } from '../mapWizard.js';
import { createDocument, ELEMENT_TYPE, LAYER_KIND, MAP_TYPE } from '../mapDocument.js';
import { generateInterior, MAX_BUILDING_M, MIN_BUILDING_M } from './interiorGenerator.js';
import { interiorCommand } from './interiorCommand.js';
import { BUILDING_TYPES, DWELLING } from './interiorRooms.js';

const GROUND_LEVEL = 0;
const BUILDING_LAYER_KINDS = new Set([LAYER_KIND.TERRAIN, LAYER_KIND.OBJECTS]);
// The interior generator leaves a margin of 1 m on each side of the map.
const MAP_MARGIN_M = 1;
const NAME_SUFFIX = ' (Innen)';

/** Map types whose buildings get interiors. */
export const TOWN_MAP_TYPES = new Set([MAP_TYPE.CITY, MAP_TYPE.VILLAGE]);

// Building flags without an interior set of their own: the closest building type.
const INTERIOR_TYPE_ALIASES = Object.freeze({
    bauernhaus: DWELLING, clanhaus: DWELLING, schmiede: 'schmied', krankenhaus: 'lazarett', buecherei: 'bibliothek',
    schulhaus: 'schule', lehrtrakt: 'universitaetstrakt', ruestungen: 'ruestungsschmied', ruestungshaendler: 'ruestungsschmied',
    kraeuter: 'kraeuterhaus', spielhaus: 'spielhalle', gerber: 'lederer', lebensmittel: 'gemischwarenladen',
    einkauf_diverses: 'gemischwarenladen',
});
// Flags that mark a place or a sign, not a building with rooms.
const NOT_A_BUILDING = new Set([
    'attentaeter', 'dorf', 'stadt', 'fluch', 'friedhof', 'galgen', 'gefahr', 'hafen', 'infrastruktur', 'marktstand',
    'person_in_not', 'portal', 'quest', 'ruine', 'schatz', 'truhe', 'versteckter_gegenstand', 'versteckter_ort', 'arena', 'burg',
    'weiler', 'einsiedelei', 'mine', 'wegkreuzung',
]);
const INTERIOR_TYPES = new Set(BUILDING_TYPES.map((type) => type.key));
const FALLBACK_TYPE = 'gemischwarenladen';

/** Building type of the interior for a building flag; null: the flag is no building (no interior). */
export function interiorTypeOf(flag) {
    if (!flag || NOT_A_BUILDING.has(flag)) return null;
    if (INTERIOR_TYPES.has(flag)) return flag;
    return INTERIOR_TYPE_ALIASES[flag] ?? FALLBACK_TYPE;
}

const clampSide = (meters) => Math.min(MAX_BUILDING_M, Math.max(MIN_BUILDING_M, Math.round(meters))) + 2 * MAP_MARGIN_M;

/**
 * Building stamps of the ground level with a building flag: [{ elementId, name, buildingType, widthM, heightM }].
 * name: the shop name of the stamp, else the asset name. The size of the interior map follows the stamp, within the
 * limits of the generator. assetById: Map asset id -> asset ({ name, buildingFlag }).
 */
export function townBuildings(document, assetById) {
    return document.layers
        .filter((layer) => BUILDING_LAYER_KINDS.has(layer.kind) && (layer.level ?? GROUND_LEVEL) === GROUND_LEVEL)
        .flatMap((layer) => layer.elements)
        .filter((element) => element.type === ELEMENT_TYPE.STAMP)
        .map((stamp) => ({ stamp, asset: assetById.get(stamp.assetId) }))
        .filter(({ asset }) => interiorTypeOf(asset?.buildingFlag) !== null)
        .map(({ stamp, asset }) => ({
            elementId: stamp.id,
            name: stamp.shopName?.trim() || asset.name,
            buildingType: interiorTypeOf(asset.buildingFlag),
            widthM: clampSide(stamp.w),
            heightM: clampSide(stamp.h),
        }));
}

/** Buildings that have no generated interior yet (the maps remember the stamp): nothing is generated twice. */
export const buildingsWithoutInterior = (buildings, existingElementIds) =>
    buildings.filter((building) => !existingElementIds.has(building.elementId));

/** Stamp ids that already have an interior of this town map. sourceMapId: the live id of the town map. */
export const interiorElementIds = (summaries, sourceMapId) => new Set(summaries
    .filter((summary) => summary.sourceMapId === sourceMapId && summary.sourceElementId)
    .map((summary) => summary.sourceElementId));

/**
 * Body of POST /api/maps for the interior of one building: a new map with the generated rooms and furniture.
 * townMap: { id, placeId, worldId }. Result: { request, report }.
 */
export function interiorMapRequest({ building, townMap, catalog, random, newId }) {
    const choices = { ...applyTypeDefaults({ name: '', worldId: null, placeId: null }, MAP_TYPE.INTERIOR), widthM: building.widthM, heightM: building.heightM };
    const empty = createDocument(choices, newId);
    const result = generateInterior({
        widthM: building.widthM, heightM: building.heightM, choices: { buildingType: building.buildingType, roomCount: null }, catalog, random, newId,
    });
    return {
        request: {
            name: `${building.name.slice(0, MAX_NAME_LENGTH - NAME_SUFFIX.length)}${NAME_SUFFIX}`,
            type: MAP_TYPE.INTERIOR,
            placeId: townMap.placeId ?? null,
            worldId: townMap.worldId ?? null,
            document: interiorCommand(empty, result, newId).apply(empty),
            sourceMapId: townMap.id,
            sourceElementId: building.elementId,
        },
        report: result.report,
    };
}
