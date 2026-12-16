// Seeded random numbers: the same seed gives the same settlement (tests, "nochmals mit gleichem Seed").

const UINT32 = 4294967296;
const MULBERRY_STEP = 0x6d2b79f5;

/** Random source with helpers. seed: any integer. */
export function createRandom(seed) {
    let state = seed >>> 0;
    const next = () => {
        state = (state + MULBERRY_STEP) >>> 0;
        let t = state;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / UINT32;
    };
    const range = (min, max) => min + next() * (max - min);
    const int = (min, max) => Math.floor(range(min, max + 1));
    return {
        next,
        range,
        int,
        chance: (probability) => next() < probability,
        pick: (items) => items[Math.floor(next() * items.length)],
    };
}

export const randomSeed = () => Math.floor(Math.random() * UINT32);

/** One entry of [[value, weight], ...]; the weights add up to 1 (a rest falls to the first entry). */
export function weightedPick(random, entries) {
    let roll = random.next();
    return (entries.find(([, weight]) => {
        roll -= weight;
        return roll < 0;
    }) ?? entries[0])[0];
}

/**
 * The items in a random order; an item with a larger weight tends to come first (keys of Efraimidis and Spirakis:
 * one random number per item, so the order is fair and needs no rejection loop).
 */
export function weightedOrder(items, weightOf, random) {
    return items
        .map((item) => ({ item, key: random.next() ** (1 / weightOf(item)) }))
        .sort((a, b) => b.key - a.key)
        .map((entry) => entry.item);
}
