/**
 * Editable lookup values of the NPC page. The key is the attribute name of the backend (NpcAttribute).
 * valueKey: text in the NPC read model. presetField: key of PRESET_FIELDS (free text with suggestions); a new text becomes a
 * new lookup entry. list: fixed choice from a lookup list (see LIST_TEXT). required: cannot be cleared.
 */
export const NPC_FIELDS = {
    FIRSTNAME: { label: 'Vorname', valueKey: 'firstname', presetField: 'vorname', required: true },
    LASTNAME: { label: 'Nachname', valueKey: 'lastname', presetField: 'nachname', required: true },
    GENDER: { label: 'Geschlecht', valueKey: 'gender', list: 'genders', required: true },
    RACE: { label: 'Rasse', valueKey: 'race', list: 'races', required: true },
    LEVEL: { label: 'Stufe', valueKey: 'level', list: 'levels', required: true },
    CLASS: { label: 'Klasse', valueKey: 'npcClass', list: 'classes' },
    SUBCLASS: { label: 'Subklasse', valueKey: 'subclass', list: 'subclasses' },
    ARMOR: { label: 'Rüstungsklasse', valueKey: 'armor', list: 'armor' },
    BACKGROUND: { label: 'Hintergrund', valueKey: 'background', presetField: 'background' },
    PERSONALITY: { label: 'Persönlichkeit', valueKey: 'personality', presetField: 'personality' },
    LIKES: { label: 'Mag', valueKey: 'likes', presetField: 'likes' },
    DISLIKES: { label: 'Abneigungen', valueKey: 'dislikes', presetField: 'dislikes' },
    IDEALS: { label: 'Ideale', valueKey: 'ideals', presetField: 'ideals' },
    FLAW: { label: 'Schwächen', valueKey: 'flaw', presetField: 'flaw' },
    TALKING_STYLE: { label: 'Gesprächsstil', valueKey: 'talkingStyle', presetField: 'talkingstyle' },
    ACCENT: { label: 'Betonung', valueKey: 'betonung', presetField: 'betonung' },
    OTHER_DESCRIPTION: { label: 'Weitere Beschreibung', valueKey: 'otherDescription', presetField: 'otherDescription' },
    CLOTHING_QUALITY: { label: 'Kleidungsqualität', valueKey: 'kleidungsQuali', presetField: 'kleidungsQuali' },
    JACKETS: { label: 'Oberteil', valueKey: 'jackets', presetField: 'jackets' },
    TROUSERS: { label: 'Beinkleid', valueKey: 'trousers', presetField: 'trousers' },
    JEWELLERY: { label: 'Schmuck', valueKey: 'jewellery', presetField: 'jewellery' },
    HAIRSTYLE: { label: 'Haarstil', valueKey: 'hairstyle', presetField: 'hairstyle' },
    HAIRCOLOR: { label: 'Haarfarbe', valueKey: 'haircolor', presetField: 'hairColor' },
    BEARDSTYLE: { label: 'Bartstil', valueKey: 'beardstyle', presetField: 'beardstyle' },
};

/** Groups of the NPC page. */
export const FIELD_GROUPS = {
    identity: ['FIRSTNAME', 'LASTNAME', 'GENDER', 'RACE'],
    personality: ['PERSONALITY', 'LIKES', 'DISLIKES', 'IDEALS', 'FLAW', 'TALKING_STYLE', 'ACCENT', 'BACKGROUND',
        'OTHER_DESCRIPTION'],
    optics: ['CLOTHING_QUALITY', 'JACKETS', 'TROUSERS', 'JEWELLERY', 'HAIRSTYLE', 'HAIRCOLOR', 'BEARDSTYLE'],
    combat: ['CLASS', 'SUBCLASS', 'LEVEL', 'ARMOR'],
};

/** Text of an entry of a fixed lookup list. */
export const LIST_TEXT = {
    genders: (entry) => entry.gendername,
    races: (entry) => entry.racename,
    levels: (entry) => String(entry.lvl),
    classes: (entry) => entry.classname,
    subclasses: (entry) => entry.subclassname,
    armor: (entry) => String(entry.acValue),
};

/** Text of a preset entry (suggestion list of a free text field); entryValueKey from PRESET_FIELDS. */
export function presetEntryText(entryValueKey, entry) {
    return entry?.[entryValueKey] ?? entry?.name ?? entry?.description ?? '';
}

/** Suggestions without empty and double texts, sorted. */
export function suggestionTexts(entryValueKey, entries) {
    const texts = entries.map((entry) => String(presetEntryText(entryValueKey, entry) ?? '').trim()).filter(Boolean);
    return [...new Set(texts)].sort((left, right) => left.localeCompare(right, 'de'));
}

/** Shown text of a value; empty values show a dash. */
export function displayValue(npc, attribute) {
    const value = npc?.[NPC_FIELDS[attribute].valueKey];
    return value === null || value === undefined || value === '' ? '—' : String(value);
}

// Place and workplace

export const ROLE_KIND = { NONE: 'none', EMPLOYEE: 'employee', CUSTOMER: 'customer' };

/** Form values of place and workplace from the NPC read model. */
export function placeDraftOf(npc) {
    const roleKind = npc?.employeeRoleId != null ? ROLE_KIND.EMPLOYEE
        : npc?.customerRoleId != null ? ROLE_KIND.CUSTOMER : ROLE_KIND.NONE;
    return {
        locationId: npc?.locationId ?? null,
        shopId: npc?.shopId ?? null,
        roleKind,
        roleId: npc?.employeeRoleId ?? npc?.customerRoleId ?? null,
    };
}

/** Body of PUT /api/npcs/{id}/place. Without shop and role the NPC has no workplace. */
export function toPlaceRequest(draft) {
    const withRole = draft.roleKind !== ROLE_KIND.NONE && draft.roleId != null;
    return {
        locationId: draft.locationId ?? null,
        shopId: draft.shopId ?? null,
        employeeRoleId: withRole && draft.roleKind === ROLE_KIND.EMPLOYEE ? draft.roleId : null,
        customerRoleId: withRole && draft.roleKind === ROLE_KIND.CUSTOMER ? draft.roleId : null,
    };
}

/** Shops for the workplace choice: with onlyHere only the shops of the chosen place (the current shop stays). */
export function shopChoices(shops, draft, onlyHere) {
    const here = (shop) => !onlyHere || draft.locationId == null || shop.locationId === draft.locationId
        || shop.id === draft.shopId;
    return shops.filter(here).sort((left, right) => (left.name ?? '').localeCompare(right.name ?? '', 'de'));
}

/** Short text for place and workplace, for example "Wohnt in Nullstadt · Mitarbeiter: Wirt bei Zum Anker". */
export function placeSummary(npc) {
    const parts = [];
    if (npc?.locationName) parts.push(`Wohnt in ${npc.locationName}`);
    const role = npc?.employeeRole ? `Mitarbeiter: ${npc.employeeRole}` : npc?.customerRole ? `Kunde: ${npc.customerRole}` : null;
    if (npc?.shopName) {
        const where = npc.shopLocationName ? ` (${npc.shopLocationName})` : '';
        parts.push(`${role ?? 'Im Shop'} bei ${npc.shopName}${where}`);
    } else if (role) {
        parts.push(role);
    }
    return parts.length ? parts.join(' · ') : 'Ohne Ort und Arbeitsplatz';
}

// Free values and stats

export function basicsDraftOf(npc) {
    return {
        age: npc?.age ?? '',
        symbol: npc?.symbol ?? '',
        clanId: npc?.clanId ?? null,
        clanPosition: npc?.clanPosition ?? '',
    };
}

/** Body of PUT /api/npcs/{id}/basics. Empty age: null. */
export function toBasicsRequest(draft) {
    const age = String(draft.age ?? '').trim();
    return {
        age: age === '' ? null : Number(age),
        symbol: draft.symbol || null,
        clanId: draft.clanId ?? null,
        clanPosition: draft.clanPosition?.trim() || null,
    };
}

export const ABILITIES = [
    { key: 'strength', label: 'ATK' },
    { key: 'dexterity', label: 'GES' },
    { key: 'constitution', label: 'CON' },
    { key: 'intelligence', label: 'INT' },
    { key: 'wisdom', label: 'WIS' },
    { key: 'charisma', label: 'CHA' },
];

// Same range as the backend (NpcEditInteractor): ability scores of D&D 5e.
export const MIN_ABILITY_SCORE = 1;
export const MAX_ABILITY_SCORE = 30;
const DEFAULT_ABILITY_SCORE = 10;

export function statsDraftOf(npc) {
    return Object.fromEntries(ABILITIES.map(({ key }) => [key, npc?.stats?.[key] ?? DEFAULT_ABILITY_SCORE]));
}

/** Error text for invalid scores, or null. */
export function statsError(draft) {
    const invalid = ABILITIES.filter(({ key }) => {
        const value = Number(draft[key]);
        return !Number.isInteger(value) || value < MIN_ABILITY_SCORE || value > MAX_ABILITY_SCORE;
    });
    return invalid.length
        ? `${invalid.map(({ label }) => label).join(', ')}: ganze Zahl von ${MIN_ABILITY_SCORE} bis ${MAX_ABILITY_SCORE}`
        : null;
}

export const toStatsRequest = (draft) => Object.fromEntries(ABILITIES.map(({ key }) => [key, Number(draft[key])]));
