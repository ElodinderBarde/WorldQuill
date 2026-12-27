// Display texts of the player character response (codes of the backend -> German).

const DAMAGE_TYPE_LABELS = {
    ACID: 'Säure',
    BLUDGEONING: 'Wucht',
    COLD: 'Kälte',
    FIRE: 'Feuer',
    FORCE: 'Energie',
    LIGHTNING: 'Blitz',
    NECROTIC: 'Nekrotisch',
    PIERCING: 'Stich',
    POISON: 'Gift',
    PSYCHIC: 'Psychisch',
    RADIANT: 'Gleissend',
    SLASHING: 'Hieb',
    THUNDER: 'Schall',
};

export const ACTION_KIND = {
    ATTACK: 'ATTACK',
    ACTION: 'ACTION',
    BONUS_ACTION: 'BONUS_ACTION',
    REACTION: 'REACTION',
    SPELL: 'SPELL',
    FEATURE: 'FEATURE',
    OTHER: 'OTHER',
};

const ACTION_KIND_LABELS = {
    ATTACK: 'Angriffe',
    ACTION: 'Aktionen',
    BONUS_ACTION: 'Bonusaktionen',
    REACTION: 'Reaktionen',
    SPELL: 'Zauber',
    FEATURE: 'Merkmale und Talente',
    OTHER: 'Weitere',
};

const ACTION_KIND_ORDER = [ACTION_KIND.ATTACK, ACTION_KIND.ACTION, ACTION_KIND.BONUS_ACTION, ACTION_KIND.REACTION,
    ACTION_KIND.SPELL, ACTION_KIND.FEATURE, ACTION_KIND.OTHER];

/** Kinds for the select of an own ability: [{ value, label }]. */
export const ACTION_KIND_OPTIONS = ACTION_KIND_ORDER.map((kind) => ({ value: kind, label: ACTION_KIND_LABELS[kind] }));

// 5 feet are one square of 1.5 m.
const METERS_PER_FOOT = 0.3;

export const toDamageTypeLabel = (code) => DAMAGE_TYPE_LABELS[code] ?? code ?? '';

export const formatBonus = (value) => (value == null ? '—' : value >= 0 ? `+${value}` : String(value));

export function formatSpeed(speedFeet) {
    if (speedFeet == null) return '—';
    return `${speedFeet} ft (${(speedFeet * METERS_PER_FOOT).toFixed(1).replace('.0', '')} m)`;
}

/** "Rapier +4, 1d8+1 Stich" */
export function formatAttack(action) {
    const damage = [action.damageDice, toDamageTypeLabel(action.damageType)].filter(Boolean).join(' ');
    return [action.name, action.attackBonus != null ? formatBonus(action.attackBonus) : null, damage ? `· ${damage}` : null]
        .filter(Boolean)
        .join(' ');
}

/** Actions grouped by kind in a fixed order: [{ kind, label, actions }]. Empty groups are left out. */
export function groupActions(actions = []) {
    return ACTION_KIND_ORDER
        .map((kind) => ({ kind, label: ACTION_KIND_LABELS[kind], actions: actions.filter((action) => action.kind === kind) }))
        .filter((group) => group.actions.length > 0);
}

export const toClassLine = (character) =>
    [character.npcClass, character.subclass ? `(${character.subclass})` : null, `Stufe ${character.level}`]
        .filter(Boolean)
        .join(' ');

/**
 * View in the shape of an NPC response, so the stat components of the NPC page can show a player character.
 */
export function toNpcLikeView(character) {
    if (!character) return null;
    return {
        npcClass: character.npcClass,
        subclass: character.subclass,
        level: character.level,
        armor: character.armorClass,
        stats: { ...character.abilities },
    };
}
