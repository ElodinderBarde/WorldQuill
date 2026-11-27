// Form rules of the NPC create page. Pure functions, no React.

const DEFAULT_ABILITY_SCORE = '10';

export const INITIAL_NPC_FORM = {
    vorname: '', vornameId: null,
    nachname: '', nachnameId: null,
    background: '', backgroundId: null,
    npc_age: '',
    race: '', raceId: null,
    genderId: '',
    classId: '',
    subclass: '', subclassId: null,
    npc_lvl: '0',
    armor: DEFAULT_ABILITY_SCORE,
    personality: '', personalityId: null,
    otherDescription: '', otherDescriptionId: null,
    likes: '', likesId: null,
    flaw: '', flawId: null,
    dislikes: '', dislikesId: null,
    ideals: '', idealsId: null,
    betonung: '', betonungId: null,
    talkingstyle: '', talkingstyleId: null,
    notes: '',
    kleidungsQuali: '', kleidungQualiId: null,
    jackets: '', jacketsId: null,
    trousers: '', trousersId: null,
    jewellery: '', jewelleryId: null,
    hairstyle: '', hairstyleId: null,
    hairColor: '', haircolorId: null,
    beardstyle: '', beardstyleId: null,

    location: '', locationId: null,
    shopType: '', shopTypeId: null,
    shop: '', shopId: null,
    customerOrEmployee: '', customerOrEmployeeId: null,
    employeePosition: '', employeePositionId: null,
    customerRoleId: '',

    charisma: DEFAULT_ABILITY_SCORE,
    wisdom: DEFAULT_ABILITY_SCORE,
    strength: DEFAULT_ABILITY_SCORE,
    constitution: DEFAULT_ABILITY_SCORE,
    intelligence: DEFAULT_ABILITY_SCORE,
    dexterity: DEFAULT_ABILITY_SCORE,

    symbol: '',
};

export const DEFAULT_STAT_VALUE = 10;

export const STAT_KEYS = ['ATK', 'CON', 'WIS', 'CHA', 'INT', 'DEX', 'AC'];

export const INITIAL_NPC_STATS = Object.fromEntries(STAT_KEYS.map((key) => [key, DEFAULT_STAT_VALUE]));

export const ROLE = { EMPLOYEE: 'Employee', CUSTOMER: 'Customer' };

const NUMERIC_FIELDS = [
    'race', 'genderId', 'classId', 'subclass', 'location', 'shopType', 'shop', 'employeePosition', 'customerRoleId',
];

// These selects keep the text value and mirror the parsed id into a second field.
const MIRRORED_ID_FIELDS = {
    race: 'raceId',
    subclass: 'subclassId',
    location: 'locationId',
    shopType: 'shopTypeId',
    shop: 'shopId',
    employeePosition: 'employeePositionId',
};

// Clothing and hair presets depend on the gender; a new gender clears them.
const GENDER_DEPENDENT_FIELDS = {
    jackets: '', trousers: '', beardstyle: '', hairstyle: '',
    jacketsId: null, trousersId: null, beardstyleId: null, hairstyleId: null,
};

function parseId(value) {
    const parsed = value === '' ? null : Number.parseInt(value, 10);
    return Number.isNaN(parsed) ? null : parsed;
}

export function applyNpcFormChange(form, name, value) {
    if (!NUMERIC_FIELDS.includes(name)) return { ...form, [name]: value };

    const parsedValue = parseId(value);
    if (name === 'genderId') return { ...form, genderId: parsedValue, ...GENDER_DEPENDENT_FIELDS };

    const mirroredField = MIRRORED_ID_FIELDS[name];
    if (mirroredField) return { ...form, [name]: value, [mirroredField]: parsedValue };

    return { ...form, [name]: parsedValue };
}

export function applyPresetSelection(form, field, value, id) {
    return { ...form, [field]: value, [`${field}Id`]: id };
}

export function applyStatChange(stats, key, value) {
    return { ...stats, [key]: parseInt(value, 10) || 0 };
}

/** After a successful create the armor class resets; the other stats stay for the next NPC. */
export function resetStatsAfterCreate(stats) {
    const kept = Object.fromEntries(STAT_KEYS.map((key) => [key, stats[key] ?? DEFAULT_STAT_VALUE]));
    return { ...kept, AC: DEFAULT_STAT_VALUE };
}

const isEmptySelection = (value) => value === null || value === undefined || value === '' || value === 0 || value === '0';

/** Returns the message for the first missing required selection, or null. */
export function findMissingSelection(form) {
    if (isEmptySelection(form.race) || isEmptySelection(form.genderId)) {
        return 'Bitte zuerst Volk und Geschlecht waehlen.';
    }
    if (form.customerOrEmployee === ROLE.CUSTOMER && isEmptySelection(form.customerRoleId)) {
        return 'Bitte einen Kundentyp waehlen.';
    }
    if (form.customerOrEmployee === ROLE.EMPLOYEE && isEmptySelection(form.employeePosition)) {
        return 'Bitte eine Mitarbeiter-Position waehlen.';
    }
    return null;
}
