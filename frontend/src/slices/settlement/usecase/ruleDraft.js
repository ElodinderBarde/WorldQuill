// Editable form state of a settlement rule, and its conversion to the request of the backend.
// Pure functions: the rule editor and the tests use them without React.

export const CONDITION_FIELD = Object.freeze({ PLACE_KIND: 'PLACE_KIND', FACTION: 'FACTION', MAP_TYPE: 'MAP_TYPE' });

export const CONDITION_FIELDS = [
    { id: CONDITION_FIELD.PLACE_KIND, label: 'Ortsart' },
    { id: CONDITION_FIELD.FACTION, label: 'Fraktion' },
    { id: CONDITION_FIELD.MAP_TYPE, label: 'Kartentyp' },
];

export const RULE_MODE = Object.freeze({ ADD: 'ADD', OVERRIDE: 'OVERRIDE' });

export const RULE_MODES = [
    { id: RULE_MODE.ADD, label: 'Ergänzen', hint: 'Wirkt neben den anderen Regeln: die höchste Anzahl gilt, feste Namen kommen dazu.' },
    { id: RULE_MODE.OVERRIDE, label: 'Überschreiben', hint: 'Steht über den anderen Regeln: für die genannten Ladentypen gilt nur diese Regel.' },
];

// Same limits as SettlementRuleRules in the backend.
export const MIN_PRIORITY = 0;
export const MAX_PRIORITY = 100;
export const DEFAULT_PRIORITY = 50;
export const MAX_SHOP_COUNT = 20;
export const MAX_NAME_LENGTH = 80;

export function emptyDraft(worldId = null) {
    return {
        id: null, version: null, worldId, name: '', active: true, mode: RULE_MODE.ADD, priority: DEFAULT_PRIORITY,
        conditions: [], requirements: [], specialNote: '',
    };
}

export function draftFromRule(rule) {
    return {
        id: rule.id,
        version: rule.version,
        worldId: rule.worldId,
        name: rule.name,
        active: rule.active,
        mode: rule.mode,
        priority: rule.priority,
        conditions: rule.conditions.map((condition) => ({ ...condition })),
        requirements: rule.shopRequirements.map((requirement) => ({
            shopTypeId: requirement.shopTypeId,
            minCount: requirement.minCount,
            fixedNames: [...requirement.fixedNames],
            forbidden: requirement.forbidden,
        })),
        specialNote: rule.specialNote ?? '',
    };
}

/** Copy of a rule as a new draft ("Duplizieren"). */
export function copyDraft(rule) {
    return { ...draftFromRule(rule), id: null, version: null, name: `${rule.name} (Kopie)`.slice(0, MAX_NAME_LENGTH) };
}

const cleanNames = (names) => [...new Set(names.map((name) => name.trim()).filter(Boolean))];

export function toRequest(draft) {
    return {
        worldId: draft.worldId,
        name: draft.name.trim(),
        active: draft.active,
        mode: draft.mode,
        priority: draft.priority,
        conditions: draft.conditions.filter((condition) => condition.value),
        shopRequirements: draft.requirements.map((requirement) => {
            const fixedNames = requirement.forbidden ? [] : cleanNames(requirement.fixedNames);
            return {
                shopTypeId: requirement.shopTypeId,
                minCount: requirement.forbidden ? 0 : Math.max(requirement.minCount, fixedNames.length),
                fixedNames,
                forbidden: requirement.forbidden,
            };
        }),
        specialNote: draft.specialNote.trim() || null,
        version: draft.version,
    };
}

/** German messages for the user; an empty list means the draft can be saved. */
export function draftProblems(draft) {
    const problems = [];
    if (!draft.name.trim()) problems.push('Die Regel braucht einen Namen.');
    if (draft.name.trim().length > MAX_NAME_LENGTH) problems.push(`Der Name hat höchstens ${MAX_NAME_LENGTH} Zeichen.`);
    if (draft.conditions.some((condition) => !condition.value)) problems.push('Eine Bedingung hat noch keinen Wert.');
    const typeIds = draft.requirements.map((requirement) => requirement.shopTypeId);
    if (new Set(typeIds).size !== typeIds.length) problems.push('Jeder Ladentyp darf nur einmal vorkommen.');
    draft.requirements.filter((requirement) => !requirement.forbidden).forEach((requirement) => {
        const count = Math.max(requirement.minCount, cleanNames(requirement.fixedNames).length);
        if (count < 1 || count > MAX_SHOP_COUNT) problems.push(`Die Anzahl liegt zwischen 1 und ${MAX_SHOP_COUNT}.`);
    });
    if (draft.requirements.length === 0 && !draft.specialNote.trim()) {
        problems.push('Die Regel braucht mindestens einen Laden oder eine Spezialregel.');
    }
    return [...new Set(problems)];
}

export const addCondition = (draft, field, value = '') =>
    ({ ...draft, conditions: [...draft.conditions, { field, value }] });

export const updateCondition = (draft, index, patch) =>
    ({ ...draft, conditions: draft.conditions.map((condition, i) => (i === index ? { ...condition, ...patch } : condition)) });

export const removeCondition = (draft, index) =>
    ({ ...draft, conditions: draft.conditions.filter((_, i) => i !== index) });

export const addRequirement = (draft, shopTypeId) => ({
    ...draft,
    requirements: [...draft.requirements, { shopTypeId, minCount: 1, fixedNames: [], forbidden: false }],
});

export const updateRequirement = (draft, index, patch) =>
    ({ ...draft, requirements: draft.requirements.map((requirement, i) => (i === index ? { ...requirement, ...patch } : requirement)) });

export const removeRequirement = (draft, index) =>
    ({ ...draft, requirements: draft.requirements.filter((_, i) => i !== index) });

/** Dropdown values of a condition field. Factions only of the rule's world (all worlds when the rule has none). */
export function conditionValues(field, options, worldId) {
    if (field === CONDITION_FIELD.PLACE_KIND) return options.placeKinds;
    if (field === CONDITION_FIELD.MAP_TYPE) return options.mapTypes;
    return options.factions.filter((faction) => worldId == null || faction.worldId === worldId);
}

const labelOf = (list, value) => list.find((entry) => entry.value === String(value))?.label ?? value;

/** One line for the rule list, e.g. "Stadt · Konföderation → 2× Bank, 3× Bücherei · ohne Spielhaus". */
export function describeRule(rule, options) {
    const conditions = rule.conditions
        .map((condition) => labelOf(conditionValues(condition.field, options, null), condition.value))
        .join(' · ');
    const typeName = (id) => options.shopTypes.find((type) => type.id === id)?.name ?? `Ladentyp ${id}`;
    const required = rule.shopRequirements.filter((requirement) => !requirement.forbidden)
        .map((requirement) => `${requirement.minCount}× ${typeName(requirement.shopTypeId)}`);
    const forbidden = rule.shopRequirements.filter((requirement) => requirement.forbidden)
        .map((requirement) => `ohne ${typeName(requirement.shopTypeId)}`);
    const effects = [...required, ...forbidden].join(', ') || 'nur Spezialregel';
    return `${conditions || 'Jede Ortschaft'} → ${effects}`;
}
