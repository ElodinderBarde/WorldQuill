// Regions of world and region maps: an area with the look of an environment type and a soft edge. Pure functions, meters.

import { FILL_MODE } from './mapDocument.js';

/** Look of each environment type; tileSize is the smallest tile, a large map makes it bigger (regionFill). */
export const REGION_TYPES = [
    { id: 'grassland', label: 'Grasland', style: { pattern: 'grass', base: '#5E8C3A', accent: '#46702A', tileSize: 2, contrast: 0.5, patches: 0.4 } },
    { id: 'forest', label: 'Wald', style: { pattern: 'grass', base: '#2E5A2A', accent: '#1C3A1A', tileSize: 2, contrast: 0.7, patches: 0.6 } },
    { id: 'tropical', label: 'Tropisch (Dschungel)', style: { pattern: 'grass', base: '#1F7A3A', accent: '#0E4A20', tileSize: 2, contrast: 0.75, patches: 0.6 } },
    { id: 'steppe', label: 'Steppe', style: { pattern: 'grass', base: '#9A9455', accent: '#6E6A3A', tileSize: 2, contrast: 0.5, patches: 0.4 } },
    { id: 'desert', label: 'Wüste', style: { pattern: 'sand', base: '#D8C08A', accent: '#B49660', tileSize: 2, contrast: 0.6, patches: 0.35 } },
    { id: 'swamp', label: 'Sumpf', style: { pattern: 'dirt', base: '#4B5A3A', accent: '#2F3A24', tileSize: 2, contrast: 0.7, patches: 0.5 } },
    { id: 'ice', label: 'Eis und Schnee', style: { pattern: 'snow', base: '#EEF3F7', accent: '#B6C2D6', tileSize: 2, contrast: 0.6, patches: 0.35 } },
    { id: 'tundra', label: 'Tundra', style: { pattern: 'gravel', base: '#8C9A8E', accent: '#5E6A60', tileSize: 2, contrast: 0.5, patches: 0.4 } },
    { id: 'mountains', label: 'Gebirge', style: { pattern: 'gravel', base: '#7A746C', accent: '#4A453F', tileSize: 2, contrast: 0.7, patches: 0.5 } },
    { id: 'volcanic', label: 'Vulkanland', style: { pattern: 'marble', base: '#3A1A10', accent: '#FF6A00', tileSize: 2, contrast: 0.9, patches: 0.4 } },
    { id: 'urban', label: 'Stadtgebiet', style: { pattern: 'cobblestone', base: '#8A847C', accent: '#4E4842', tileSize: 2, contrast: 0.6, patches: 0.3 } },
    { id: 'sea', label: 'Meer', style: { pattern: 'water', base: '#1D4F7A', accent: '#9CC7E0', tileSize: 2, contrast: 0.5, patches: 0.35 } },
];

/** Share of the larger map side: one pattern tile, and the soft edge of a region. */
const TILE_SHARE = 1 / 150;
const FEATHER_SHARE = 1 / 60;

/** Largest soft edge that the editor offers, in meters. */
export const MAX_FEATHER_METERS = 50000;

export const regionType = (id) => REGION_TYPES.find((region) => region.id === id) ?? null;

/** The pattern with a tile that grows with the map: on a world map a tile of 2 m would only be noise. */
export function scaledPattern(style, mapSize) {
    const sideM = Math.max(mapSize.widthM, mapSize.heightM);
    return { ...style, tileSize: Math.max(style.tileSize, sideM * TILE_SHARE) };
}

/**
 * Fill of a new region of the type on a map of the given size: the pattern grows with the map, so it stays visible
 * on a world map; the soft edge also grows with the map. opacity: the current opacity of the tool.
 */
export function regionFill(region, mapSize, opacity = 1) {
    const sideM = Math.max(mapSize.widthM, mapSize.heightM);
    return {
        mode: FILL_MODE.PATTERN,
        color: region.style.base,
        pattern: scaledPattern(region.style, mapSize),
        textureAssetId: null,
        tileM: 2,
        opacity,
        featherM: sideM * FEATHER_SHARE,
        region: region.id,
    };
}

/** Blur radius (canvas pixels) for the soft edge of an area: half the edge width, so the blend spans about the edge width. */
export const featherBlurPixels = (featherM, pixelsPerMeter) => (featherM > 0 ? (featherM * pixelsPerMeter) / 2 : 0);
