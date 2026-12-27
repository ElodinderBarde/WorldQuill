// Form of the character sheet the game master fills in (CharacterSheetRequest). Pure functions.

/** Rule systems for the suggestions; empty = D&D 5e (the page shows the D&D values). */
export const RULE_SYSTEM_SUGGESTIONS = ['DSA 5', 'Vampire: Die Maskerade V5', 'Mass Effect (5e)', 'Pathfinder 2e', 'Call of Cthulhu 7'];

const ABILITY_KEYS = ['strength', 'dexterity', 'constitution', 'intelligence', 'wisdom', 'charisma'];
export const ABILITY_LABELS = { strength: 'STR', dexterity: 'GES', constitution: 'KON', intelligence: 'INT', wisdom: 'WEI', charisma: 'CHA' };
const DEFAULT_SCORE = '10';
const NUMBER_FIELDS = ['level', 'age', 'maxHitPoints', 'armorClass', 'speedFeet', 'initiativeBonus', 'proficiencyBonus', 'passivePerception'];
const TEXT_FIELDS = ['characterName', 'playerName', 'ruleSystem', 'raceName', 'className', 'subclassName', 'backgroundName', 'avatarUrl'];

export const EMPTY_SHEET_FORM = Object.freeze({
    characterName: '', playerName: '', ruleSystem: '', raceName: '', className: '', subclassName: '', backgroundName: '',
    avatarUrl: '', level: '1', age: '', maxHitPoints: '', armorClass: '', speedFeet: '', initiativeBonus: '',
    proficiencyBonus: '', passivePerception: '',
    abilities: Object.fromEntries(ABILITY_KEYS.map((key) => [key, DEFAULT_SCORE])),
    sheetFields: [],
});

/** true: the character uses D&D 5e (no rule system or a 5e system): the page shows the D&D values. */
export const usesDndValues = (ruleSystem) => !ruleSystem?.trim() || /d&d|5e/i.test(ruleSystem);

const text = (value) => (value == null ? '' : String(value));

/** Form of a stored character (PlayerCharacterDTO). */
export function toSheetForm(character) {
    return {
        ...EMPTY_SHEET_FORM,
        characterName: text(character.characterName),
        playerName: text(character.playerName),
        ruleSystem: text(character.ruleSystem),
        raceName: text(character.race),
        className: text(character.npcClass),
        subclassName: text(character.subclass),
        backgroundName: text(character.background),
        avatarUrl: character.importSource === 'MANUAL' ? text(character.avatarUrl) : '',
        level: text(character.level),
        age: text(character.age),
        maxHitPoints: text(character.maxHitPoints),
        armorClass: text(character.armorClass),
        speedFeet: text(character.speedFeet),
        initiativeBonus: text(character.initiativeBonus),
        proficiencyBonus: text(character.proficiencyBonus),
        passivePerception: text(character.passivePerception),
        abilities: Object.fromEntries(ABILITY_KEYS.map((key) => [key, text(character.abilities?.[key] ?? DEFAULT_SCORE)])),
        sheetFields: (character.sheetFields ?? []).map((field) => ({ ...field })),
    };
}

function integerOf(value, label) {
    const trimmed = String(value ?? '').trim();
    if (!trimmed) return { value: null };
    return /^-?\d+$/.test(trimmed) ? { value: Number(trimmed) } : { error: `${label}: ganze Zahl erwartet.` };
}

const NUMBER_LABELS = {
    level: 'Stufe', age: 'Alter', maxHitPoints: 'Max. TP', armorClass: 'RK', speedFeet: 'Bewegung',
    initiativeBonus: 'Initiative', proficiencyBonus: 'Übungsbonus', passivePerception: 'Passive Wahrnehmung',
};

/**
 * Request body of the form, or { error }. Empty numbers become null; empty sheet rows are left out;
 * a field name twice is an error (formulas name other fields).
 */
export function toSheetRequest(form) {
    if (!form.characterName.trim()) return { error: 'Der Charaktername fehlt.' };
    const request = Object.fromEntries(TEXT_FIELDS.map((key) => [key, form[key].trim() || null]));
    for (const key of NUMBER_FIELDS) {
        const parsed = integerOf(form[key], NUMBER_LABELS[key]);
        if (parsed.error) return parsed;
        request[key] = parsed.value;
    }
    const abilities = {};
    for (const key of ABILITY_KEYS) {
        const parsed = integerOf(form.abilities[key], ABILITY_LABELS[key]);
        if (parsed.error) return parsed;
        abilities[key] = parsed.value ?? Number(DEFAULT_SCORE);
    }
    request.abilities = abilities;
    const sheetFields = form.sheetFields
        .map((field) => ({ section: field.section.trim(), name: field.name.trim(), value: field.value.trim() }))
        .filter((field) => field.name || field.value);
    if (sheetFields.some((field) => !field.name)) return { error: 'Jedes Feld des Bogens braucht einen Namen.' };
    const names = sheetFields.map((field) => field.name.toLowerCase());
    if (new Set(names).size !== names.length) return { error: 'Ein Feldname kommt zweimal vor.' };
    request.sheetFields = sheetFields;
    return { request };
}

const field = (section, name, value = '') => ({ section, name, value });

/**
 * Starting fields for some rule systems. Only names the rules use for sure; the game master adds the rest.
 * Vampire uses the English names of V5, because the German edition was not checked.
 */
export const SHEET_TEMPLATES = [
    {
        key: 'blank', label: 'Blanko (Name und Wert)', fields: [field('Werte', 'Beispielwert', '12'), field('Werte', 'Hälfte', '= abrunden(Beispielwert / 2)')],
    },
    {
        key: 'dsa5', label: 'DSA 5: Eigenschaften',
        fields: ['Mut', 'Klugheit', 'Intuition', 'Charisma', 'Fingerfertigkeit', 'Gewandtheit', 'Konstitution', 'Körperkraft']
            .map((name) => field('Eigenschaften', name, '12')),
    },
    {
        key: 'vtm5', label: 'Vampire V5: Attribute (englisch)',
        fields: [
            ...['Strength', 'Dexterity', 'Stamina'].map((name) => field('Physical', name, '1')),
            ...['Charisma', 'Manipulation', 'Composure'].map((name) => field('Social', name, '1')),
            ...['Intelligence', 'Wits', 'Resolve'].map((name) => field('Mental', name, '1')),
            field('Tracker', 'Health', '= Stamina + 3'),
            field('Tracker', 'Willpower', '= Composure + Resolve'),
        ],
    },
];

/** Adds the fields of a template; fields with a name that exists already are left out. */
export function withTemplate(sheetFields, templateKey) {
    const template = SHEET_TEMPLATES.find((entry) => entry.key === templateKey);
    if (!template) return sheetFields;
    const names = new Set(sheetFields.map((entry) => entry.name.trim().toLowerCase()));
    return [...sheetFields, ...template.fields.filter((entry) => !names.has(entry.name.toLowerCase())).map((entry) => ({ ...entry }))];
}
