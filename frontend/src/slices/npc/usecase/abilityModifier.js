// D&D rule: the ability modifier is (score - 10) / 2, rounded down.
const ABILITY_BASE_SCORE = 10;
const ABILITY_SCORE_STEP = 2;

export function abilityModifier(score) {
    if (typeof score !== 'number') return null;
    return Math.floor((score - ABILITY_BASE_SCORE) / ABILITY_SCORE_STEP);
}

export function formatModifier(modifier) {
    if (modifier === null) return null;
    return modifier >= 0 ? `+${modifier}` : `${modifier}`;
}
