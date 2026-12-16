// Choices of the generation dialog. Every empty choice (null) becomes a random value, so "Generieren" without input
// gives a complete settlement.

import { MAP_TYPE } from '../mapDocument.js';

export const SETTLEMENT_TYPES = [
    { id: MAP_TYPE.VILLAGE, label: 'Dorf' },
    { id: MAP_TYPE.CITY, label: 'Stadt' },
    { id: MAP_TYPE.RUIN, label: 'Ruine' },
];

export const TERRAIN_FEATURE = Object.freeze({ FOREST: 'FOREST', RIVER: 'RIVER', COAST: 'COAST', ROCKS: 'ROCKS', FIELDS: 'FIELDS' });

export const TERRAIN_FEATURES = [
    { id: TERRAIN_FEATURE.FOREST, label: 'Wald' },
    { id: TERRAIN_FEATURE.RIVER, label: 'Fluss' },
    { id: TERRAIN_FEATURE.COAST, label: 'Küste mit Hafen' },
    { id: TERRAIN_FEATURE.ROCKS, label: 'Felsen und Hügel' },
    { id: TERRAIN_FEATURE.FIELDS, label: 'Felder' },
];

/** Course of the river (only with the terrain feature RIVER): through the town core or past the town. */
export const RIVER_COURSE = Object.freeze({ THROUGH: 'THROUGH', EDGE: 'EDGE' });
export const RIVER_COURSES = [
    { id: RIVER_COURSE.THROUGH, label: 'Durch den Ort' },
    { id: RIVER_COURSE.EDGE, label: 'Am Ortsrand' },
];
const RIVER_THROUGH_CHANCE = 0.5;

/** Density of the built-up area: plot area and gaps between houses are multiplied by the factor. */
export const DENSITY = Object.freeze({ LOOSE: 'LOOSE', MEDIUM: 'MEDIUM', DENSE: 'DENSE' });
export const DENSITIES = [
    { id: DENSITY.LOOSE, label: 'Locker', factor: 1.3 },
    { id: DENSITY.MEDIUM, label: 'Mittel', factor: 1 },
    { id: DENSITY.DENSE, label: 'Dicht', factor: 0.75 },
];

/**
 * Base shape of the street network. ROUND: main roads in a star around the plaza. LINEAR: one road through the
 * settlement (along the river when there is one), short side streets. GRID: straight streets at right angles. CLUSTER:
 * short, winding streets without a clear direction.
 */
export const SETTLEMENT_SHAPE = Object.freeze({ ROUND: 'ROUND', LINEAR: 'LINEAR', GRID: 'GRID', CLUSTER: 'CLUSTER' });
export const SETTLEMENT_SHAPES = [
    { id: SETTLEMENT_SHAPE.ROUND, label: 'Rund um den Platz' },
    { id: SETTLEMENT_SHAPE.LINEAR, label: 'Lang entlang Strasse oder Fluss' },
    { id: SETTLEMENT_SHAPE.GRID, label: 'Raster (Planstadt)' },
    { id: SETTLEMENT_SHAPE.CLUSTER, label: 'Haufendorf' },
];

/**
 * Street rules of a shape. mainRoads: count range (null: from the settlement type; a wall sets it to the gates).
 * curl: factor of the turning of the streets. mainJitter: factor of the spread of the main road directions.
 * branchTurn: deviation of a side street from the right angle (radians). branchLength: share of the radius.
 * reach: how far from the center side streets start (share of the radius). ringRoadChance: chance of a ring road.
 * extraPlazas: additional small plazas of a city (quarters). straight: main roads without bend.
 */
export const SHAPE_RULES = {
    [SETTLEMENT_SHAPE.ROUND]: {
        mainRoads: null, curl: 1, mainJitter: 1, branchTurn: 0.4, branchLength: [0.35, 0.85], reach: 1.1, ringRoadChance: 0.3,
        extraPlazas: [0, 1], straight: false,
    },
    [SETTLEMENT_SHAPE.LINEAR]: {
        mainRoads: [2, 2], curl: 0.6, mainJitter: 0.3, branchTurn: 0.3, branchLength: [0.12, 0.3], reach: 2, ringRoadChance: 0,
        extraPlazas: [0, 0], straight: false,
    },
    [SETTLEMENT_SHAPE.GRID]: {
        mainRoads: [4, 4], curl: 0, mainJitter: 0, branchTurn: 0, branchLength: [0.4, 0.9], reach: 1.1, ringRoadChance: 0,
        extraPlazas: [1, 2], straight: true,
    },
    [SETTLEMENT_SHAPE.CLUSTER]: {
        mainRoads: [2, 3], curl: 2.2, mainJitter: 1.5, branchTurn: 0.9, branchLength: [0.2, 0.5], reach: 0.9, ringRoadChance: 0,
        extraPlazas: [0, 1], straight: false,
    },
};

/** Chance of each shape when the shape is random, per settlement type (a village is never a planned grid). */
const SHAPE_WEIGHTS = {
    [MAP_TYPE.VILLAGE]: [[SETTLEMENT_SHAPE.ROUND, 0.3], [SETTLEMENT_SHAPE.LINEAR, 0.35], [SETTLEMENT_SHAPE.CLUSTER, 0.35]],
    [MAP_TYPE.CITY]: [[SETTLEMENT_SHAPE.ROUND, 0.5], [SETTLEMENT_SHAPE.GRID, 0.25], [SETTLEMENT_SHAPE.LINEAR, 0.1], [SETTLEMENT_SHAPE.CLUSTER, 0.15]],
    [MAP_TYPE.RUIN]: [[SETTLEMENT_SHAPE.ROUND, 0.4], [SETTLEMENT_SHAPE.GRID, 0.2], [SETTLEMENT_SHAPE.LINEAR, 0.1], [SETTLEMENT_SHAPE.CLUSTER, 0.3]],
};

/** Gates of a wall: every main road leaves the town through one. Random range per settlement type. */
export const MIN_GATES = 1;
export const MAX_GATES = 6;
const GATES = { [MAP_TYPE.VILLAGE]: [1, 2], [MAP_TYPE.CITY]: [2, 4], [MAP_TYPE.RUIN]: [1, 3] };

function weightedPick(random, entries) {
    let roll = random.next() * entries.reduce((sum, [, weight]) => sum + weight, 0);
    return (entries.find(([, weight]) => {
        roll -= weight;
        return roll < 0;
    }) ?? entries[0])[0];
}

/** Chance of each terrain feature when the terrain is random. */
const FEATURE_CHANCE = 0.4;
export const MIN_POPULATION = 1;
export const MAX_POPULATION = 100000;
export const MIN_INHABITANTS_PER_PURPOSE = 5;
export const MAX_INHABITANTS_PER_PURPOSE = 10000;

/**
 * Rules of each settlement type. population: random range. perPurpose: random range of inhabitants per building with
 * a purpose (not a dwelling, not a storehouse). perHouse: inhabitants of one dwelling.
 * Layout: mainRoads from the edges to the center; streets branch off every streetSpacingM with branchChance; lanes:
 * a third level of short streets in the core. plotM2: ground per house incl. garden and street share (size of the
 * settlement). coreShare: inner share of the radius with row houses. wallChance: chance of a wall when it is random.
 */
export const SETTLEMENT_RULES = {
    [MAP_TYPE.VILLAGE]: {
        population: [60, 400], perPurpose: [40, 90], perHouse: 5, roadWidthM: 4, plazaRadiusM: [7, 11],
        mainRoads: [2, 3], streetSpacingM: [34, 58], branchChance: 0.7, lanes: false, plotM2: 380, coreShare: 0, wallChance: 0,
    },
    [MAP_TYPE.CITY]: {
        population: [600, 4000], perPurpose: [70, 160], perHouse: 8, roadWidthM: 6, plazaRadiusM: [12, 20],
        mainRoads: [3, 5], streetSpacingM: [30, 44], branchChance: 0.9, lanes: true, plotM2: 125, coreShare: 0.6, wallChance: 0.45,
    },
    [MAP_TYPE.RUIN]: {
        population: [30, 200], perPurpose: [60, 120], perHouse: 5, roadWidthM: 3, plazaRadiusM: null,
        mainRoads: [2, 3], streetSpacingM: [32, 55], branchChance: 0.6, lanes: false, plotM2: 260, coreShare: 0.35, wallChance: 0.35,
    },
};

/** Empty dialog: everything random, style "Standard". */
export const emptySettlementChoices = (mapType) => ({
    mapType: SETTLEMENT_TYPES.some((type) => type.id === mapType) ? mapType : null,
    terrain: null,
    population: null,
    inhabitantsPerPurpose: null,
    style: 'Standard',
    density: null,
    walled: null,
    gates: null,
    shape: null,
    riverCourse: null,
    seed: null,
});

/** Messages for invalid input; empty when the choices can be generated. */
export function settlementChoiceErrors(choices) {
    const errors = [];
    const outside = (value, min, max) => value != null && (!Number.isInteger(value) || value < min || value > max);
    if (outside(choices.population, MIN_POPULATION, MAX_POPULATION)) {
        errors.push(`Die Einwohnerzahl liegt zwischen ${MIN_POPULATION} und ${MAX_POPULATION}.`);
    }
    if (outside(choices.inhabitantsPerPurpose, MIN_INHABITANTS_PER_PURPOSE, MAX_INHABITANTS_PER_PURPOSE)) {
        errors.push(`Einwohner je Zweckgebäude liegt zwischen ${MIN_INHABITANTS_PER_PURPOSE} und ${MAX_INHABITANTS_PER_PURPOSE}.`);
    }
    if (outside(choices.gates, MIN_GATES, MAX_GATES)) {
        errors.push(`Die Zahl der Tore liegt zwischen ${MIN_GATES} und ${MAX_GATES}.`);
    }
    return errors;
}

/** Fills every empty choice with a random value and derives the building counts. */
export function resolveSettlementChoices(choices, random) {
    const mapType = choices.mapType ?? random.pick(SETTLEMENT_TYPES).id;
    const rules = SETTLEMENT_RULES[mapType];
    const population = choices.population ?? random.int(...rules.population);
    const inhabitantsPerPurpose = choices.inhabitantsPerPurpose ?? random.int(...rules.perPurpose);
    const terrain = choices.terrain ?? TERRAIN_FEATURES.filter(() => random.chance(FEATURE_CHANCE)).map((feature) => feature.id);
    const density = choices.density ?? random.pick(DENSITIES).id;
    const walled = choices.walled ?? random.chance(rules.wallChance);
    const riverCourse = choices.riverCourse ?? (random.chance(RIVER_THROUGH_CHANCE) ? RIVER_COURSE.THROUGH : RIVER_COURSE.EDGE);
    // Drawn last, so the earlier values of a seed stay as they were before the shapes existed.
    const shape = choices.shape ?? weightedPick(random, SHAPE_WEIGHTS[mapType]);
    const gates = walled ? (choices.gates ?? random.int(...GATES[mapType])) : 0;
    const ringRoad = random.chance(SHAPE_RULES[shape].ringRoadChance);
    return {
        mapType,
        population,
        inhabitantsPerPurpose,
        terrain,
        density,
        densityFactor: DENSITIES.find((entry) => entry.id === density).factor,
        walled,
        gates,
        shape,
        ringRoad,
        riverCourse,
        style: choices.style,
        houses: Math.max(1, Math.ceil(population / rules.perHouse)),
        purposeBuildings: Math.max(1, Math.round(population / inhabitantsPerPurpose)),
        rules,
    };
}
