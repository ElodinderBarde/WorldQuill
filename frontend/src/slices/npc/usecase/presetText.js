// Free texts of the preset fields (NPC create page and generator) before they become new lookup entries.

const NAME_FIELDS = new Set(['vorname', 'nachname']);
// After these characters a name part starts again: X'celhan -> X'Celhan, anna-lena -> Anna-Lena.
const NAME_JOINERS = new Set(["'", '’', '-']);

/**
 * Upper case for the first letter and for a letter directly after an apostrophe or hyphen.
 * A space after the apostrophe keeps the next letter as typed ("X' celhan"). Other letters stay as typed.
 */
export function formatName(text) {
    const trimmed = String(text ?? '').trim().replace(/\s+/g, ' ');
    return [...trimmed].map((char, index) => {
        const startsPart = index === 0 || NAME_JOINERS.has(trimmed[index - 1]);
        return startsPart ? char.toLocaleUpperCase('de') : char;
    }).join('');
}

/** Text as it is stored: names formatted, other texts only trimmed. */
export const presetText = (field, text) => (NAME_FIELDS.has(field) ? formatName(text) : String(text ?? '').trim());

/** Further values of a new entry: a first name belongs to race and gender, a last name to a race. */
export function newEntryFieldsFor(field, draft) {
    if (field === 'vorname') return { race: { id: draft.raceId }, gender: { id: draft.genderId } };
    if (field === 'nachname') return { race: { id: draft.raceId } };
    return {};
}
