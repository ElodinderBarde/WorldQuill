import { STAT_KEYS } from './npcCreateForm.js';

// One roll gives 3 to 20.
const LOWEST_ROLL = 3;
const ROLL_RANGE = 18;

export const RANDOM_STATS_MIN_VALUE = 7;
export const RANDOM_STATS_MAX_TOTAL = 80;

function roll(random) {
    return Math.floor(random() * ROLL_RANGE) + LOWEST_ROLL;
}

/** Rolls until the value is greater than min. */
export function rollAbove(min, random = Math.random) {
    let value = roll(random);
    while (value <= min) value = roll(random);
    return value;
}

function rollStats(minValue, random) {
    return Object.fromEntries(STAT_KEYS.map((key) => [key, rollAbove(minValue, random)]));
}

const sumOf = (stats) => Object.values(stats).reduce((total, value) => total + value, 0);

/** Rolls all stats above minValue until their sum is at most maxTotal. */
export function rollStatsWithTotalConstraint(minValue, maxTotal, random = Math.random) {
    let stats = rollStats(minValue, random);
    while (sumOf(stats) > maxTotal) stats = rollStats(minValue, random);
    return stats;
}

// Keys of the rolled stats (create form) for the ability scores of the NPC page.
const ABILITY_OF_STAT = { ATK: 'strength', DEX: 'dexterity', CON: 'constitution', INT: 'intelligence', WIS: 'wisdom', CHA: 'charisma' };

/** New ability scores for an existing NPC: the same rules as on the create page (without armor class). */
export function rollAbilityScores(random = Math.random) {
    const rolled = rollStatsWithTotalConstraint(RANDOM_STATS_MIN_VALUE, RANDOM_STATS_MAX_TOTAL, random);
    return Object.fromEntries(Object.entries(ABILITY_OF_STAT).map(([stat, ability]) => [ability, rolled[stat]]));
}
