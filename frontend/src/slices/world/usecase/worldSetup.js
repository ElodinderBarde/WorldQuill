/**
 * Steps of the intro for a new world. WELCOME and NAME are always shown; the user can skip the others.
 * The world is created after the last data step (PARTY); TOUR only explains the pages.
 */
export const SETUP_STEP = Object.freeze({
    WELCOME: 'welcome',
    NAME: 'name',
    DESCRIPTION: 'description',
    SETTLEMENT: 'settlement',
    PARTY: 'party',
    TOUR: 'tour',
});

export const SETUP_STEPS = Object.freeze([
    { id: SETUP_STEP.WELCOME, title: 'Willkommen', skippable: false },
    { id: SETUP_STEP.NAME, title: 'Name der Welt', skippable: false },
    { id: SETUP_STEP.DESCRIPTION, title: 'Beschreibung der Welt', skippable: true },
    { id: SETUP_STEP.SETTLEMENT, title: 'Erste Ortschaft', skippable: true },
    { id: SETUP_STEP.PARTY, title: 'Erste Gruppe (Party)', skippable: true },
    { id: SETUP_STEP.TOUR, title: 'Kurze Tour', skippable: true },
]);

/** Last step whose data goes to the backend; "Weiter" on this step creates the world. */
export const LAST_DATA_STEP = SETUP_STEP.PARTY;

/** Same limits as the backend (WorldSetupInteractor, WorldEntryInteractor). */
export const MAX_WORLD_NAME_LENGTH = 50;
export const MAX_ENTRY_NAME_LENGTH = 50;

/** Kinds of the first settlement; value = WorldNodeType of the backend. */
export const SETTLEMENT_TYPES = Object.freeze([
    { value: 'CITY', label: 'Stadt' },
    { value: 'VILLAGE', label: 'Dorf' },
    { value: 'SITE', label: 'Anderer Ort' },
]);

export const EMPTY_SETUP_FORM = Object.freeze({
    worldName: '',
    description: '',
    settlementType: SETTLEMENT_TYPES[0].value,
    settlementName: '',
    factionName: '',
    partyName: '',
});

/** Form fields that belong to a skippable step. A skipped step sends none of them. */
const FIELDS_OF_STEP = Object.freeze({
    [SETUP_STEP.DESCRIPTION]: ['description'],
    [SETUP_STEP.SETTLEMENT]: ['settlementName', 'factionName'],
    [SETUP_STEP.PARTY]: ['partyName'],
});

const trimmedOrNull = (text) => (text && text.trim() ? text.trim() : null);

/** The form without the values of the skipped steps. */
export function withoutSkippedSteps(form, skippedSteps) {
    const cleared = { ...form };
    skippedSteps.forEach((stepId) => {
        (FIELDS_OF_STEP[stepId] ?? []).forEach((field) => { cleared[field] = EMPTY_SETUP_FORM[field]; });
    });
    return cleared;
}

/** Request body of POST /api/campaigns (WorldSetupRequest). Empty parts are null. */
export function toSetupRequest(form) {
    const settlementName = trimmedOrNull(form.settlementName);
    return {
        worldName: form.worldName.trim(),
        description: trimmedOrNull(form.description),
        settlement: settlementName
            ? { type: form.settlementType, name: settlementName, factionName: trimmedOrNull(form.factionName) }
            : null,
        partyName: trimmedOrNull(form.partyName),
    };
}

/** "Weiter" is possible when the step has what it needs; only the name of the world is required. */
export function canLeaveStep(stepId, form) {
    return stepId !== SETUP_STEP.NAME || form.worldName.trim().length > 0;
}
