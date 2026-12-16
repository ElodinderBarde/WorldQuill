// German names for the values of the Map Maker. One place for all labels, so every page uses the same terms.

export const STATUS_LABEL = { DRAFT: 'Entwurf', LIVE: 'Live' };

export const SECTIONS = [
    { id: 'BUILDING', label: 'Gebäude' },
    { id: 'STRUCTURE', label: 'Strukturen' },
    { id: 'DECO', label: 'Deko' },
    { id: 'INTERIOR', label: 'Interieur' },
    { id: 'TERRAIN', label: 'Gelände' },
    { id: 'TEXTURE', label: 'Texturen' },
    { id: 'BRUSH', label: 'Pinsel' },
];

export const sectionLabel = (id) => SECTIONS.find((section) => section.id === id)?.label ?? id;

export const LAYER_KIND_LABEL = { TERRAIN: 'Gelände', OBJECTS: 'Objekte', GRID: 'Raster', NOTES: 'Notizen' };

export const VISIBILITY_LABEL = { VISIBLE: 'Sichtbar', PARTIAL: 'Teilweise (transparent)', HIDDEN: 'Ausgeblendet' };

export const PATH_ROLES = [
    { id: 'WALL', label: 'Mauer', color: '#3b3129', widthM: 0.5 },
    { id: 'DOOR', label: 'Tür', color: '#8b5a2b', widthM: 0.3 },
    { id: 'WINDOW', label: 'Fenster', color: '#8fb8d6', widthM: 0.2 },
    { id: 'ROAD', label: 'Strasse', color: '#a89276', widthM: 3 },
    { id: 'RIVER', label: 'Fluss', color: '#2f6fa3', widthM: 4 },
    { id: 'LINE', label: 'Linie', color: '#222222', widthM: 0.2 },
];

export const pathRole = (id) => PATH_ROLES.find((role) => role.id === id) ?? PATH_ROLES.at(-1);

export const BIOMES = [
    { id: 'TEMPERATE', label: 'Gemässigt' },
    { id: 'FOREST', label: 'Wald' },
    { id: 'DESERT', label: 'Wüste' },
    { id: 'TUNDRA', label: 'Tundra' },
    { id: 'MOUNTAIN', label: 'Gebirge' },
    { id: 'COAST', label: 'Küste' },
    { id: 'SWAMP', label: 'Sumpf' },
    { id: 'UNDERGROUND', label: 'Untergrund' },
    { id: 'MAGIC', label: 'Magisch' },
];

/** "12.5 m", "1.2 km", "0.8 m": short lengths for panels and the status bar. */
export function formatMeters(meters) {
    if (!Number.isFinite(meters)) return '';
    if (Math.abs(meters) >= 1000) return `${(meters / 1000).toFixed(2).replace(/\.?0+$/, '')} km`;
    if (Math.abs(meters) >= 10) return `${meters.toFixed(1).replace(/\.0$/, '')} m`;
    return `${meters.toFixed(2).replace(/\.?0+$/, '')} m`;
}

/** Date and time in the Swiss form, "10.12.2026, 14:05". */
export function formatDateTime(isoText) {
    if (!isoText) return '';
    const date = new Date(isoText);
    return Number.isNaN(date.getTime()) ? '' : date.toLocaleString('de-CH', { dateStyle: 'short', timeStyle: 'short' });
}
