// Notice board of a place: posted quests and nonsense jobs. Pure functions.

export const PLACE_KIND = Object.freeze({ CITY: 'CITY', VILLAGE: 'VILLAGE', HAMLET: 'HAMLET', SITE: 'SITE' });

/** Options of the kind of a nonsense job; '' = every kind of place. */
export const PLACE_KIND_OPTIONS = [
    { value: '', label: 'Alle Ortschaften' },
    { value: PLACE_KIND.CITY, label: 'Stadt' },
    { value: PLACE_KIND.VILLAGE, label: 'Dorf' },
    { value: PLACE_KIND.HAMLET, label: 'Weiler' },
    { value: PLACE_KIND.SITE, label: 'Ort' },
];

/** How many nonsense jobs the board shows. */
export const NONSENSE_JOB_COUNT = 3;

const COMPLETED = 'abgeschlossen';

/** Kind of the place (LocationDTO; a site of type HAMLET is a hamlet); null for a battlemap: it has no notice board. */
export function placeKindOf(location) {
    if (!location || location.battlemapName) return null;
    if (location.cityName) return PLACE_KIND.CITY;
    if (location.villageName) return PLACE_KIND.VILLAGE;
    if (location.siteName) return location.siteType === PLACE_KIND.HAMLET ? PLACE_KIND.HAMLET : PLACE_KIND.SITE;
    return null;
}

/** Quests of the place, for the management of the board. */
export const questsOfPlace = (quests, locationId) => quests.filter((quest) => quest.locationId === locationId);

/** Parchments of the board: posted quests of the place that are not completed. */
export const postedQuests = (quests, locationId) => questsOfPlace(quests, locationId)
    .filter((quest) => quest.posted && (quest.status ?? '').toLowerCase() !== COMPLETED);

/** Nonsense jobs for the kind of place: jobs of the kind and jobs for every kind. */
export const jobsForKind = (jobs, kind) => jobs.filter((job) => job.placeKind == null || job.placeKind === kind);

/** Up to count jobs in random order (random: function like Math.random). */
export function pickJobs(jobs, count, random = Math.random) {
    const pool = [...jobs];
    const picked = [];
    while (picked.length < count && pool.length > 0) {
        picked.push(pool.splice(Math.floor(random() * pool.length), 1)[0]);
    }
    return picked;
}

/** Copy of the quest list with the changed mark "posted". */
export const withPosted = (quests, questId, posted) => quests.map((quest) => (quest.questID === questId ? { ...quest, posted } : quest));

/** Head of a quest line and its follow-up quests, for the detail page. */
export function questLineOf(quests, quest) {
    const previous = quests.find((entry) => entry.questID === quest.previousQuestId) ?? null;
    const followUps = quests.filter((entry) => entry.previousQuestId === quest.questID && entry.questID !== quest.questID);
    return { previous, followUps };
}
