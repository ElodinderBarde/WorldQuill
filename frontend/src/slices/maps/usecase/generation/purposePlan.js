// Which buildings with a purpose a settlement gets and in which order the generator places them. The first placed
// building gets the free place nearest to the center, so this order shapes the town core. Important buildings tend to
// stand near the center, but the seed decides the order: cores of different seeds differ.

import { PURPOSE_ORDER } from './assetRoles.js';
import { weightedOrder } from './random.js';

/** The most important flags of a type are always wished (a city has a town hall, a tavern and a church). */
const ESSENTIAL_COUNT = 3;
/** Flags that stand at the main plaza, in random order, when the settlement has them. */
const PLAZA_PURPOSES = { CITY: ['rathaus', 'kirche'], VILLAGE: ['kirche', 'taverne'], RUIN: [] };
/** Weight of a flag: 1 / (1 + rank / RANK_SOFTNESS), rank in PURPOSE_ORDER. A larger value flattens the weights. */
const RANK_SOFTNESS = 6;

/**
 * Plan of the purpose buildings. hasPurpose(flag): the library has a stamp for the flag.
 * Result: wished (flags the population asks for), missing (wished flags without a stamp), built (flags to place, in
 * placing order; other flags with a stamp replace the missing ones, so the number of buildings stays).
 */
export function planPurposes({ mapType, count, hasPurpose, random }) {
    const order = PURPOSE_ORDER[mapType] ?? [];
    if (count <= 0 || order.length === 0) return { wished: [], missing: [], built: [] };
    const weightOf = (flag) => 1 / (1 + order.indexOf(flag) / RANK_SOFTNESS);
    const wished = wishedPurposes(order, count, weightOf, random);
    const available = order.filter((flag) => hasPurpose(flag));
    const built = builtPurposes(wished, available, count, weightOf, random);
    return {
        wished,
        missing: [...new Set(wished.filter((flag) => !hasPurpose(flag)))],
        built: placingOrder(built, PLAZA_PURPOSES[mapType] ?? [], weightOf, random),
    };
}

function wishedPurposes(order, count, weightOf, random) {
    if (count >= order.length) return Array.from({ length: count }, (_, i) => order[i % order.length]);
    const essential = order.slice(0, Math.min(ESSENTIAL_COUNT, count));
    const others = weightedOrder(order.slice(essential.length), weightOf, random);
    return [...essential, ...others.slice(0, count - essential.length)];
}

function builtPurposes(wished, available, count, weightOf, random) {
    if (available.length === 0) return [];
    const built = wished.filter((flag) => available.includes(flag));
    const spare = weightedOrder(available.filter((flag) => !built.includes(flag)), weightOf, random);
    built.push(...spare.slice(0, Math.max(0, count - built.length)));
    // Fewer kinds than buildings: kinds repeat (two taverns in a large city).
    for (let i = 0; built.length < count; ++i) built.push(available[i % available.length]);
    return built;
}

/** Plaza buildings first (random order among them), then the rest weighted by importance. */
function placingOrder(flags, plazaFlags, weightOf, random) {
    const atPlaza = weightedOrder(plazaFlags.filter((flag) => flags.includes(flag)), () => 1, random);
    const rest = [...flags];
    atPlaza.forEach((flag) => rest.splice(rest.indexOf(flag), 1));
    return [...atPlaza, ...weightedOrder(rest, weightOf, random)];
}
