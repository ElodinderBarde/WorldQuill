// Surfaces of roads (paths with role ROAD). A road keeps its colour; the optional field style.texture names one of
// the surfaces below. A missing field (older documents) or null draws the road in its colour as before.
// Every surface is a procedural pattern of backgroundPatterns.js, so it needs no asset.

/** Planks lie across the road: the pattern turns with every segment. Other surfaces look the same in every direction. */
export const ROAD_TEXTURES = Object.freeze([
    {
        id: 'DIRT', label: 'Erde', alongPath: false, edge: '#4a3420',
        style: { pattern: 'dirt', base: '#8A6A48', accent: '#5C4329', tileSize: 1.6, contrast: 0.6, patches: 0 },
    },
    {
        id: 'GRAVEL', label: 'Kies', alongPath: false, edge: '#6b6455',
        style: { pattern: 'gravel', base: '#A39A86', accent: '#6E6656', tileSize: 1.0, contrast: 0.7, patches: 0 },
    },
    {
        id: 'COBBLESTONE', label: 'Kopfsteinpflaster', alongPath: false, edge: '#3c3833',
        style: { pattern: 'cobblestone', base: '#7D7770', accent: '#3E3A35', tileSize: 1.2, contrast: 0.7, patches: 0 },
    },
    {
        id: 'FLAGSTONES', label: 'Steinplatten', alongPath: false, edge: '#5c5a55',
        style: { pattern: 'concrete', base: '#A8A59D', accent: '#6E6C66', tileSize: 1.6, contrast: 0.7, patches: 0 },
    },
    {
        id: 'PLANKS', label: 'Holzbohlen', alongPath: true, edge: '#3e2814',
        style: { pattern: 'wood', base: '#946640', accent: '#563620', tileSize: 2.4, contrast: 0.6, patches: 0 },
    },
]);

export const roadTexture = (id) => ROAD_TEXTURES.find((texture) => texture.id === id) ?? null;

/** Width of the darker edge on each side of a textured road, as share of the road width (at most EDGE_MAX_M). */
export const EDGE_SHARE = 0.06;
export const EDGE_MAX_M = 0.25;

/** Edge width in meters of a textured road of the given width. */
export const roadEdgeWidth = (widthM) => Math.min(widthM * EDGE_SHARE, EDGE_MAX_M);

/**
 * Surface of a generated street: main roads, streets and lanes per map type. Cities are paved, villages have gravel
 * and dirt, ruins keep old paving on the main roads. Unknown map types get the village surfaces.
 */
const SETTLEMENT_TEXTURES = {
    CITY: { MAIN: 'FLAGSTONES', STREET: 'COBBLESTONE', LANE: 'GRAVEL' },
    VILLAGE: { MAIN: 'GRAVEL', STREET: 'DIRT', LANE: 'DIRT' },
    RUIN: { MAIN: 'COBBLESTONE', STREET: 'GRAVEL', LANE: 'DIRT' },
};

export function settlementRoadTexture(mapType, level) {
    const byLevel = SETTLEMENT_TEXTURES[mapType] ?? SETTLEMENT_TEXTURES.VILLAGE;
    return byLevel[level] ?? null;
}

/** Style with the surface; null or an unknown id removes the field (plain colour, like older documents). */
export function withRoadTexture(style, textureId) {
    const { texture: _OLD, ...rest } = style;
    return roadTexture(textureId) ? { ...rest, texture: textureId } : rest;
}
