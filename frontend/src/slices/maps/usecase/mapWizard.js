// Wizard "Neue Karte": steps, defaults per map type, checks, and the request that creates the draft.
// Pure functions; the hook useMapWizard holds the state.

import { DEFAULT_CELL_METERS, GRID_SHAPE } from './grid.js';
import { createDocument, MAP_TYPE } from './mapDocument.js';
import { PATTERN_PRESETS } from './patterns/backgroundPatterns.js';
import { scaledPattern } from './regions.js';

export const WIZARD_STEP = Object.freeze({ TYPE: 'TYPE', BINDING: 'BINDING', SIZE: 'SIZE', GRID: 'GRID', BACKGROUND: 'BACKGROUND', SUMMARY: 'SUMMARY' });

export const WIZARD_STEPS = [
    { id: WIZARD_STEP.TYPE, label: 'Kartentyp' },
    { id: WIZARD_STEP.BINDING, label: 'Name und Ort' },
    { id: WIZARD_STEP.SIZE, label: 'Grösse und Massstab' },
    { id: WIZARD_STEP.GRID, label: 'Raster' },
    { id: WIZARD_STEP.BACKGROUND, label: 'Untergrund' },
    { id: WIZARD_STEP.SUMMARY, label: 'Übersicht' },
];

export const MAX_NAME_LENGTH = 120;
export const MIN_SIDE_METERS = 3;
// A world map spans thousands of kilometres; the canvas limit below keeps the pixels in check.
export const MAX_SIDE_METERS = 5_000_000;
export const MIN_CELL_METERS = 0.25;
export const MAX_CELL_METERS = 5000;
// The canvas of a browser has limits (Safari is the strictest); the export later works in tiles above this.
export const MAX_CANVAS_PIXELS = 16384;

/**
 * Defaults per map type. metersPerPixel: pixels per meter at zoom 100 % (a battle map with 1.5 m cells gets 75 px
 * per cell). The grid suggestion follows D&D: battle maps, interiors and caves in 1.5 m squares; towns without grid.
 */
export const MAP_TYPES = [
    { id: MAP_TYPE.VILLAGE, label: 'Dorf', hint: 'Bauernhöfe, Felder, ein Platz mit Taverne. Ohne Raster.', widthM: 300, heightM: 200, metersPerPixel: 0.25, grid: null, preset: 'meadow' },
    { id: MAP_TYPE.CITY, label: 'Stadt', hint: 'Dichter Kern, Mauern, Viertel. Ohne Raster.', widthM: 800, heightM: 600, metersPerPixel: 0.5, grid: null, preset: 'cobblestone' },
    { id: MAP_TYPE.RUIN, label: 'Ruine', hint: 'Zerfallene Gebäude im Gelände.', widthM: 120, heightM: 90, metersPerPixel: 0.1, grid: { shape: GRID_SHAPE.SQUARE, cellM: DEFAULT_CELL_METERS }, preset: 'moss' },
    { id: MAP_TYPE.BATTLEMAP, label: 'Battlemap', hint: 'Kampfkarte mit Rasterfeldern zu 1.5 m (5 ft).', widthM: 36, heightM: 24, metersPerPixel: 0.02, grid: { shape: GRID_SHAPE.SQUARE, cellM: DEFAULT_CELL_METERS }, preset: 'meadow' },
    { id: MAP_TYPE.INTERIOR, label: 'Interieur', hint: 'Ein Stockwerk eines Gebäudes mit Räumen und Möbeln.', widthM: 24, heightM: 18, metersPerPixel: 0.02, grid: { shape: GRID_SHAPE.SQUARE, cellM: DEFAULT_CELL_METERS }, preset: 'planks' },
    { id: MAP_TYPE.WORLD, label: 'Weltkarte', hint: 'Kontinente, Meere, Klimazonen und Flüsse. Ohne Raster; «Weltkarte generieren» füllt sie.', widthM: 1_600_000, heightM: 1_000_000, metersPerPixel: 1000, grid: null, preset: 'water', scalePattern: true },
    { id: MAP_TYPE.CAVE, label: 'Höhle', hint: 'Eigene Karte, später über ein Portal mit dem Eingang verbunden.', widthM: 60, heightM: 45, metersPerPixel: 0.03, grid: { shape: GRID_SHAPE.SQUARE, cellM: DEFAULT_CELL_METERS }, preset: 'cave-floor' },
];

export const mapTypeInfo = (typeId) => MAP_TYPES.find((type) => type.id === typeId) ?? MAP_TYPES[0];

export const DEFAULT_GRID_STYLE = Object.freeze({ color: '#000000', opacity: 0.35 });

const presetStyle = (presetId) => ({ ...(PATTERN_PRESETS.find((preset) => preset.id === presetId) ?? PATTERN_PRESETS[0]).style });

/** Choices of a fresh wizard: the first type with its defaults. */
export function initialChoices(typeId = MAP_TYPES[0].id) {
    return applyTypeDefaults({ name: '', worldId: null, placeId: null }, typeId);
}

/** Changing the type resets size, scale, grid and background to the defaults of that type; name and place stay. */
export function applyTypeDefaults(choices, typeId) {
    const type = mapTypeInfo(typeId);
    return {
        ...choices,
        type: type.id,
        widthM: type.widthM,
        heightM: type.heightM,
        metersPerPixel: type.metersPerPixel,
        grid: type.grid ? { ...type.grid, ...DEFAULT_GRID_STYLE } : null,
        backgroundPresetId: type.preset,
        background: type.scalePattern
            ? scaledPattern(presetStyle(type.preset), { widthM: type.widthM, heightM: type.heightM })
            : presetStyle(type.preset),
    };
}

/** Size of the map at zoom 100 % in pixels. */
export const pixelSize = (choices) => ({
    width: Math.round(choices.widthM / choices.metersPerPixel),
    height: Math.round(choices.heightM / choices.metersPerPixel),
});

/** Number of grid cells in each direction (rounded down), for the summary. */
export function cellCount(choices) {
    if (!choices.grid) return null;
    return { columns: Math.floor(choices.widthM / choices.grid.cellM), rows: Math.floor(choices.heightM / choices.grid.cellM) };
}

/** Problems of one step, as German messages. Empty = the step is complete. */
export function stepErrors(step, choices) {
    const errors = [];
    if (step === WIZARD_STEP.TYPE && !MAP_TYPES.some((type) => type.id === choices.type)) {
        errors.push('Bitte einen Kartentyp wählen.');
    }
    if (step === WIZARD_STEP.BINDING) {
        const name = choices.name.trim();
        if (!name) errors.push('Die Karte braucht einen Namen.');
        if (name.length > MAX_NAME_LENGTH) errors.push(`Der Name hat mehr als ${MAX_NAME_LENGTH} Zeichen.`);
    }
    if (step === WIZARD_STEP.SIZE) {
        const sideOk = (value) => Number.isFinite(value) && value >= MIN_SIDE_METERS && value <= MAX_SIDE_METERS;
        if (!sideOk(choices.widthM) || !sideOk(choices.heightM)) {
            errors.push(`Breite und Höhe liegen zwischen ${MIN_SIDE_METERS} und ${MAX_SIDE_METERS} m.`);
        }
        if (!(choices.metersPerPixel > 0)) errors.push('Der Massstab muss grösser als 0 sein.');
    }
    if (step === WIZARD_STEP.GRID && choices.grid) {
        const cell = choices.grid.cellM;
        if (!Number.isFinite(cell) || cell < MIN_CELL_METERS || cell > MAX_CELL_METERS) {
            errors.push(`Ein Rasterfeld misst ${MIN_CELL_METERS} bis ${MAX_CELL_METERS} m.`);
        }
    }
    return errors;
}

/** Hints that do not block (shown in yellow). */
export function stepWarnings(step, choices) {
    const warnings = [];
    if (step === WIZARD_STEP.SIZE) {
        const { width, height } = pixelSize(choices);
        if (width > MAX_CANVAS_PIXELS || height > MAX_CANVAS_PIXELS) {
            warnings.push('Bei 100 % Zoom ist die Karte grösser als 16384 Pixel. Das Bearbeiten geht, ein Bild-Export braucht später Kacheln.');
        }
    }
    if (step === WIZARD_STEP.GRID && choices.grid) {
        const cells = cellCount(choices);
        if (cells.columns * cells.rows > 250000) warnings.push('Sehr viele Rasterfelder. Beim Herauszoomen blendet der Editor das Raster aus.');
    }
    return warnings;
}

export const isComplete = (choices) => WIZARD_STEPS.every((step) => stepErrors(step.id, choices).length === 0);

/** Body of POST /api/maps. */
export function createMapRequest(choices, newId) {
    const document = createDocument({
        widthM: choices.widthM,
        heightM: choices.heightM,
        metersPerPixel: choices.metersPerPixel,
        background: choices.background,
        grid: choices.grid,
    }, newId);
    return {
        name: choices.name.trim(),
        type: choices.type,
        placeId: choices.placeId,
        worldId: choices.worldId,
        document,
    };
}
