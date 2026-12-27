// Finds the id of a lookup entry by its text, or creates the entry.
// The gateway functions are parameters, so the rule is testable without HTTP.

const NAME_CANDIDATE_KEYS = {
    firstname: ['firstname', 'first_name', 'name'],
    lastname: ['lastname', 'last_name', 'name'],
    description: ['description', 'name'],
    betonung: ['betonung', 'description', 'name'],
    name: ['name', 'description'],
};

const normalize = (value) => String(value ?? '').trim().toLowerCase();

function nameCandidates(entry, matchField) {
    const keys = NAME_CANDIDATE_KEYS[matchField] || [matchField, 'name', 'description'];
    return keys.map((key) => entry?.[key]).filter((value) => typeof value === 'string');
}

const extractId = (entry, idKey) => entry?.[idKey] ?? entry?.id ?? entry?.ID ?? null;

/**
 * @param {{ resource, value, idKey, matchField, contextFilter?, newEntryFields? }} request
 *        newEntryFields: further values of a new entry, for example the race of a new last name
 * @param {{ getEntries: (resource) => Promise<Array>, createEntry: (resource, entry) => Promise<object> }} gateway
 * @returns {Promise<number|null>} null for empty text
 */
export async function resolveOrCreateId(
    { resource, value, idKey, matchField, contextFilter, newEntryFields = {} },
    { getEntries, createEntry }
) {
    if (!value || !value.trim()) return null;

    const expected = normalize(value);
    const hasSameName = (entry) => nameCandidates(entry, matchField).some((candidate) => normalize(candidate) === expected);

    const entries = await getEntries(resource);
    const sameName = entries.filter(hasSameName);

    const inContext = sameName.find((entry) => (contextFilter ? contextFilter(entry) : true));
    const inContextId = extractId(inContext, idKey);
    if (inContextId != null) return inContextId;

    // With a context (names: race and gender) an entry of another context does not fit: the NPC save refuses it.
    // A new entry with the chosen race follows instead (V92 allows the same text per race).
    // The backend returns an existing entry with the same text instead of a second one (also a hidden one).
    const fallbackId = contextFilter ? null : extractId(sameName[0], idKey);
    if (fallbackId != null) {
        console.warn(`Eintrag fuer ${resource} mit gleichem Namen existiert bereits; verwende vorhandene ID ${fallbackId}.`);
        return fallbackId;
    }

    const created = await createEntry(resource, { ...newEntryFields, [matchField]: value.trim() });
    const createdId = extractId(created, idKey);
    if (createdId == null) {
        throw new Error(`API ${resource} returned no ${idKey}. Response: ${JSON.stringify(created)}`);
    }
    return createdId;
}
