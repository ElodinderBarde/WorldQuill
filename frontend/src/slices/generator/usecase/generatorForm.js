// Form rules of the NPC generator. Pure functions, no React.
//
// Every field is optional: an empty field is random, a filled field is fixed and the generator keeps it.
// Preset fields (names, personality, appearance) hold { text, id }: a selected preset entry has an id and goes
// to the backend; free text has no id yet. The generator then fills the field at random, the page shows the
// text instead, and the entry is created only when the user saves (nothing is persisted before that).

import { PRESET_FIELDS } from '@/slices/npc/adapter/presetFieldConfig.js';

export const MIN_FAMILY_MEMBERS = 1;
export const MAX_FAMILY_MEMBERS = 100;
const DEFAULT_FAMILY_MEMBERS = '4';

// Values of the backend enum ClassGeneration: class of an NPC whose class is not fixed.
export const CLASS_GENERATION = { RANDOM: 'RANDOM', NONE: 'NONE' };

export const IDENTITY_PRESETS = [['vorname', 'Vorname'], ['nachname', 'Nachname']];

export const PERSONALITY_PRESETS = [
    ['background', 'Hintergrund'],
    ['personality', 'Persönlichkeit'],
    ['otherDescription', 'Weitere Info'],
    ['likes', 'Gefällt'],
    ['dislikes', 'Gefällt nicht'],
    ['ideals', 'Ideale'],
    ['flaw', 'Mangel'],
    ['betonung', 'Betonung'],
    ['talkingstyle', 'Sprechstil'],
];

export const APPEARANCE_PRESETS = [
    ['kleidungsQuali', 'Kleidungsqualität'],
    ['jackets', 'Oberteil'],
    ['trousers', 'Beinkleid'],
    ['jewellery', 'Schmuck'],
    ['hairstyle', 'Haarstil'],
    ['hairColor', 'Haarfarbe'],
    ['beardstyle', 'Bartstil'],
];

export const ABILITIES = [
    ['strength', 'STR'], ['dexterity', 'DEX'], ['constitution', 'CON'],
    ['intelligence', 'INT'], ['wisdom', 'WIS'], ['charisma', 'CHA'],
];

// Property of the preview (NpcReadDTO) that shows a preset field.
const PREVIEW_PROPERTY = {
    vorname: 'firstname',
    nachname: 'lastname',
    background: 'background',
    personality: 'personality',
    otherDescription: 'otherDescription',
    likes: 'likes',
    dislikes: 'dislikes',
    ideals: 'ideals',
    flaw: 'flaw',
    betonung: 'betonung',
    talkingstyle: 'talkingStyle',
    kleidungsQuali: 'kleidungsQuali',
    jackets: 'jackets',
    trousers: 'trousers',
    jewellery: 'jewellery',
    hairstyle: 'hairstyle',
    hairColor: 'haircolor',
    beardstyle: 'beardstyle',
};

// Select fields hold the id as string; the key is the property of the backend request (NpcWriteDTO).
const SELECT_FIELDS = ['raceId', 'genderId', 'classId', 'subclassId', 'levelId', 'clanId'];

// A first name belongs to a race and a gender, a last name to a race: a new race or gender clears them.
const NAMES_OF_RACE = ['vorname', 'nachname'];
const NAMES_OF_GENDER = ['vorname'];

const EMPTY_PRESET = { text: '', id: null };

export const INITIAL_GENERATOR_FORM = {
    presets: Object.fromEntries(Object.keys(PREVIEW_PROPERTY).map((field) => [field, EMPTY_PRESET])),
    ...Object.fromEntries(SELECT_FIELDS.map((field) => [field, ''])),
    npc_age: '',
    clan_position: '',
    symbol: '',
    abilities: Object.fromEntries(ABILITIES.map(([key]) => [key, ''])),
    // Most NPCs of a town have no adventurer class: the user decides, separately for the relatives.
    withClass: true,
    hasFamily: false,
    familyMemberCount: DEFAULT_FAMILY_MEMBERS,
    relativesWithClass: false,
};

const clearPresets = (presets, fields) =>
    ({ ...presets, ...Object.fromEntries(fields.map((field) => [field, EMPTY_PRESET])) });

/** Change of a select, number, text or checkbox field. */
export function changeField(form, name, value) {
    if (name === 'raceId') return { ...form, raceId: value, presets: clearPresets(form.presets, NAMES_OF_RACE) };
    if (name === 'genderId') return { ...form, genderId: value, presets: clearPresets(form.presets, NAMES_OF_GENDER) };
    if (name === 'classId') return { ...form, classId: value, subclassId: '' };
    // Without class the class fields are empty: a fixed class would contradict the choice.
    if (name === 'withClass' && !value) return { ...form, withClass: false, classId: '', subclassId: '' };
    return { ...form, [name]: value };
}

export function changeAbility(form, key, value) {
    return { ...form, abilities: { ...form.abilities, [key]: value } };
}

/** Typed text: no preset entry is selected any more. */
export function typePreset(form, field, text) {
    return { ...form, presets: { ...form.presets, [field]: { text, id: null } } };
}

export function selectPreset(form, field, text, id) {
    return { ...form, presets: { ...form.presets, [field]: { text, id } } };
}

const intOrNull = (value) => {
    const parsed = Number.parseInt(value, 10);
    return Number.isNaN(parsed) ? null : parsed;
};

const textOrNull = (value) => (value && value.trim() ? value.trim() : null);

/** Request body of POST /api/npc-generator/previews: only the fixed values, everything else stays null. */
export function toFixedValues(form) {
    const presetIds = Object.fromEntries(Object.entries(form.presets)
        .filter(([, preset]) => preset.id != null)
        .map(([field, preset]) => [PRESET_FIELDS[field].payloadIdKey, preset.id]));
    return {
        ...presetIds,
        ...Object.fromEntries(SELECT_FIELDS.map((field) => [field, intOrNull(form[field])])),
        npc_age: intOrNull(form.npc_age),
        clan_position: textOrNull(form.clan_position),
        symbol: textOrNull(form.symbol),
        ...Object.fromEntries(ABILITIES.map(([key]) => [key, intOrNull(form.abilities[key])])),
    };
}

/** Free texts without preset entry: [{ field, text }]. */
export function pendingTexts(form) {
    return Object.entries(form.presets)
        .filter(([, preset]) => preset.id == null && textOrNull(preset.text))
        .map(([field, preset]) => ({ field, text: preset.text.trim() }));
}

/** Shows the free texts in the generated NPC; their ids are set on save. */
export function applyPendingTexts(generated, pending) {
    const npc = { ...generated.npc };
    const draft = { ...generated.draft };
    pending.forEach(({ field, text }) => {
        npc[PREVIEW_PROPERTY[field]] = text;
        draft[PRESET_FIELDS[field].payloadIdKey] = null;
    });
    return { ...generated, npc, draft };
}

const classGeneration = (withClass) => (withClass ? CLASS_GENERATION.RANDOM : CLASS_GENERATION.NONE);

export const npcClassGeneration = (form) => classGeneration(form.withClass);

export const relativeClassGeneration = (form) => classGeneration(form.relativesWithClass);

/** Number of relatives, or 0 without family. */
export function familyMemberCount(form) {
    if (!form.hasFamily) return 0;
    const count = intOrNull(form.familyMemberCount) ?? MIN_FAMILY_MEMBERS;
    return Math.min(MAX_FAMILY_MEMBERS, Math.max(MIN_FAMILY_MEMBERS, count));
}

/** Values of a new preset entry besides its text: a name needs race (and gender) of the NPC. */
// The rule lives in the NPC slice (also used by the NPC create page).
export { newEntryFieldsFor } from '@/slices/npc/usecase/presetText.js';

/**
 * Sets the ids of the free texts in the draft.
 * @param resolveId async (field, text, draft) => id; finds or creates the preset entry
 */
export async function resolvePendingIds(draft, pending, resolveId) {
    const resolved = { ...draft };
    for (const { field, text } of pending) {
        resolved[PRESET_FIELDS[field].payloadIdKey] = await resolveId(field, text, draft);
    }
    return resolved;
}
