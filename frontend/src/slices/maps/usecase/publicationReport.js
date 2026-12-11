// Publication of a live map on its place map: the choices of the publish dialog and the summary of the answer.

/** Default of the publish dialog: markers yes; shops and NPCs create data, so the user chooses them. */
export const DEFAULT_PUBLICATION = Object.freeze({ markers: true, shops: false, npcs: false });
export const NO_PUBLICATION = Object.freeze({ markers: false, shops: false, npcs: false });

/** Kind of the background job that creates markers, shops and NPCs (backend: MapPublicationJob.KIND). */
export const MAP_PUBLICATION_JOB = 'MAP_PUBLICATION';

const counted = (count, one, many) => `${count} ${count === 1 ? one : many}`;

/** Short German summary for the message bar; empty when nothing happened and there is no note. */
export function publicationReportText(report) {
    if (!report) return '';
    const parts = [];
    if (report.markersCreated > 0) parts.push(`${counted(report.markersCreated, 'Markierung', 'Markierungen')} gesetzt`);
    if (report.markersUpdated > 0) parts.push(`${counted(report.markersUpdated, 'Markierung', 'Markierungen')} aktualisiert`);
    if (report.markersRemoved > 0) parts.push(`${counted(report.markersRemoved, 'Markierung', 'Markierungen')} entfernt`);
    if (report.shopsCreated > 0) parts.push(`${counted(report.shopsCreated, 'Shop', 'Shops')} erstellt`);
    if (report.npcsCreated > 0) parts.push(`${counted(report.npcsCreated, 'NPC', 'NPCs')} erstellt`);
    const summary = parts.length > 0 ? `Ortskarte: ${parts.join(', ')}.` : '';
    return [summary, ...(report.notes ?? [])].filter(Boolean).join(' ');
}
