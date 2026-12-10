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
