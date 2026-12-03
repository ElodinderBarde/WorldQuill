// Hit points as dice notation: "2d8+4" (also "2w8+4", W for Würfel) or a fixed number ("11").
// The same rules as the backend (combat/entity/DiceNotation.java).

const MAX_DICE = 100;
const MIN_SIDES = 2;
const MAX_SIDES = 100;
const MAX_MODIFIER = 9999;
const DICE = /^(\d{1,3})\s*[dDwW]\s*(\d{1,3})\s*(?:([+-])\s*(\d{1,4}))?$/;
const FIXED = /^\d{1,4}$/;
const MIN_HIT_POINTS = 1;
// Mean of one die: (sides + 1) / 2.
const DIE_MEAN_DIVISOR = 2;

/** { count, sides, modifier }; count 0 for a fixed number. null: no valid notation. */
export function parseDice(text) {
    const trimmed = (text ?? '').trim();
    if (FIXED.test(trimmed)) {
        const fixed = Number.parseInt(trimmed, 10);
        return fixed >= MIN_HIT_POINTS ? { count: 0, sides: 0, modifier: fixed } : null;
    }
    const match = DICE.exec(trimmed);
    if (!match) return null;
    const count = Number.parseInt(match[1], 10);
    const sides = Number.parseInt(match[2], 10);
    const amount = match[4] ? Number.parseInt(match[4], 10) : 0;
    const modifier = match[3] === '-' ? -amount : amount;
    if (count < 1 || count > MAX_DICE || sides < MIN_SIDES || sides > MAX_SIDES || Math.abs(modifier) > MAX_MODIFIER) return null;
    return { count, sides, modifier };
}

/** Sum of the dice plus modifier, at least 1 (a monster with "1d4-3" still has 1 hit point). */
export function rollDice(dice, random = Math.random) {
    let sum = dice.modifier;
    for (let die = 0; die < dice.count; ++die) sum += Math.floor(random() * dice.sides) + 1;
    return Math.max(MIN_HIT_POINTS, sum);
}

/** Mean value as in the stat blocks (rounded down), at least 1. */
export function averageDice(dice) {
    return Math.max(MIN_HIT_POINTS, Math.floor((dice.count * (dice.sides + 1)) / DIE_MEAN_DIVISOR) + dice.modifier);
}
