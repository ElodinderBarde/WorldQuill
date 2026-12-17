// Publication of a live map on its place map: the choices of the publish dialog and the summary of the answer.

/**
 * Default of the publish dialog: markers yes; shops and NPCs create data, so the user chooses them.
 * population: inhabitants for the dwellings (only with NPCs); null: no households.
 */
export const DEFAULT_PUBLICATION = Object.freeze({ markers: true, shops: false, npcs: false, population: null, stock: false });
export const NO_PUBLICATION = Object.freeze({ markers: false, shops: false, npcs: false, population: null, stock: false });

/** Key of the map document where the settlement generator keeps the population (prefill of the publish dialog). */
export const POPULATION_KEY = 'population';

/** Key of the map document: the settlement generator chose "fill the shops with the item presets" (prefill). */
export const STOCK_KEY = 'stockShops';

/** Kind of the background job that creates markers, shops and NPCs (backend: MapPublicationJob.KIND). */
export const MAP_PUBLICATION_JOB = 'MAP_PUBLICATION';

const counted = (count, one, many) => `${count} ${count === 1 ? one : many}`;

/**
 * First choices of the dialog: the population of the map document, when the generator stored one. When the generator
 * chose the item presets, shops and stock start checked (the stock goes only into new shops).
 */
export function initialPublication(document) {
    const population = document?.[POPULATION_KEY];
    const stock = document?.[STOCK_KEY] === true;
    return {
        ...DEFAULT_PUBLICATION,
        population: Number.isInteger(population) && population > 0 ? population : null,
        shops: stock || DEFAULT_PUBLICATION.shops,
        stock,
    };
}

/** Body for the backend: the population only with NPCs and as a positive whole number. */
export function publicationRequest(publication) {
    const population = Number(publication.population);
    const withInhabitants = publication.npcs && Number.isInteger(population) && population > 0;
    // The stock goes only into new shops: without the shop choice there is none.
    return { ...publication, population: withInhabitants ? population : null, stock: Boolean(publication.shops && publication.stock) };
}

/** Short German summary for the message bar; empty when nothing happened and there is no note. */
export function publicationReportText(report) {
    if (!report) return '';
    const parts = [];
    if (report.markersCreated > 0) parts.push(`${counted(report.markersCreated, 'Markierung', 'Markierungen')} gesetzt`);
    if (report.markersUpdated > 0) parts.push(`${counted(report.markersUpdated, 'Markierung', 'Markierungen')} aktualisiert`);
    if (report.markersRemoved > 0) parts.push(`${counted(report.markersRemoved, 'Markierung', 'Markierungen')} entfernt`);
    if (report.shopsCreated > 0) parts.push(`${counted(report.shopsCreated, 'Shop', 'Shops')} erstellt`);
    if (report.householdsCreated > 0) parts.push(`${counted(report.householdsCreated, 'Familie', 'Familien')} angesiedelt`);
    if (report.npcsCreated > 0) parts.push(`${counted(report.npcsCreated, 'NPC', 'NPCs')} erstellt`);
    const summary = parts.length > 0 ? `Ortskarte: ${parts.join(', ')}.` : '';
    return [summary, ...(report.notes ?? [])].filter(Boolean).join(' ');
}
