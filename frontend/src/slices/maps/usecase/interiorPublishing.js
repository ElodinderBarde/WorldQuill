// Publishing the generated interiors of a town map in one go (map list: "Alle veröffentlichen"; publish dialog of
// the town map: "Generierte Interieurs mitveröffentlichen"). The interiors need no markers, shops or NPCs: publishing
// makes them live, the shop finds its interior through the building stamp (backend ShopInteriors).

const NO_PUBLICATION = {};

/** Drafts generated from the map sourceMapId (summaries of the map list, status and sourceMapId of the server). */
export const generatedDrafts = (summaries, sourceMapId) =>
    summaries.filter((summary) => summary.status === 'DRAFT' && summary.sourceMapId != null && summary.sourceMapId === sourceMapId);

/**
 * Publishes the drafts one after the other; a failed draft stays a draft, the others go on.
 * api: { getMap(id) -> { version }, publishMap(id, version, publication) -> { map: { summary: { id } } } }.
 * @returns {Promise<{ liveIds: number[], failures: Array<{ name: string, message: string }> }>}
 */
export async function publishInteriors(drafts, api, onProgress) {
    const liveIds = [];
    const failures = [];
    // One after the other on purpose: each publish needs the current version, and the server gets one request at a time.
    for (const [index, draft] of drafts.entries()) {
        try {
            const { version } = await api.getMap(draft.id);
            const result = await api.publishMap(draft.id, version, NO_PUBLICATION);
            liveIds.push(result.map.summary.id);
        } catch (err) {
            failures.push({ name: draft.name, message: err?.message ?? String(err) });
        }
        onProgress?.(index + 1, drafts.length);
    }
    return { liveIds, failures };
}

/** Message after publishing: how many interiors are live, which failed. */
export function interiorPublishText({ liveIds, failures }) {
    const done = liveIds.length === 1 ? '1 Interieur ist live' : `${liveIds.length} Interieurs sind live`;
    if (failures.length === 0) return `${done}. Die Kartenbilder entstehen im Hintergrund.`;
    return `${done}. Nicht veröffentlicht: ${failures.map((failure) => `${failure.name} (${failure.message})`).join(', ')}.`;
}
