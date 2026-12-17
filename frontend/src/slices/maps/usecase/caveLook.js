// Look of the cave of the rock brush: the rock outside and the wall band carry a stone texture (the pattern system
// of the backgrounds), like the hand drawn stamps of the library. Pure functions; the canvas draws with them.

/** Share of the rock colour (outsideColor) laid over the stone texture: the texture stays visible below it. */
export const ROCK_TINT_ALPHA = 0.45;
/** Dark break edge along the passages and light ridge further inside the wall band, as share of the wall width. */
export const EDGE_WIDTH_SHARE = 0.18;
export const RIDGE_WIDTH_SHARE = 0.9;
export const EDGE_COLOR = '#000000';
export const EDGE_ALPHA = 0.7;
export const RIDGE_COLOR = '#ffffff';
export const RIDGE_ALPHA = 0.12;

const ROCK_STYLE = Object.freeze({ pattern: 'gravel', base: '#5A544C', accent: '#25221F', tileSize: 3, contrast: 0.85, patches: 0.55 });
const WALL_TILE_METERS = 1.5;
const WALL_ACCENT = '#000000';
const WALL_CONTRAST = 0.6;
const WALL_PATCHES = 0.4;

/** Older caves have no setting: they get the texture too. textured false: flat colours as before. */
export const isTextured = (cave) => cave?.textured !== false;

/** Pattern styles of the rock outside and of the wall band (patternCanvas: pattern, base, accent, tileSize, ...). */
export function caveTextures(cave) {
    return {
        rock: ROCK_STYLE,
        wall: { pattern: 'gravel', base: cave.wallColor, accent: WALL_ACCENT, tileSize: WALL_TILE_METERS, contrast: WALL_CONTRAST, patches: WALL_PATCHES },
    };
}
