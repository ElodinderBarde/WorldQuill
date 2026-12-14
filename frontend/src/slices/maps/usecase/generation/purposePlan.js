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
 * Settlement rules (settlementRules.js): required = flags the place must have, one entry per building (repeats for
 * several shops of a type); forbidden = flags the place must not have. Required flags come before the others and
 * count into count; with more required buildings than count the settlement gets all of them.
 * Result: wished (flags the population and the rules ask for), missing (wished flags without a stamp), built (flags
 * to place, in placing order; other flags with a stamp replace the missing ones, so the number of buildings stays;
 * a missing required flag is not replaced).
 */
export function planPurposes({ mapType, count, hasPurpose, random, required = [], forbidden = [] }) {
    const order = (PURPOSE_ORDER[mapType] ?? []).filter((flag) => !forbidden.includes(flag));
    if (count <= 0 && required.length === 0) return { wished: [], missing: [], built: [] };
    const weightOf = (flag) => 1 / (1 + Math.max(0, order.indexOf(flag)) / RANK_SOFTNESS);
    const freeCount = Math.max(0, count - required.length);
    const freeOrder = order.filter((flag) => !required.includes(flag));
    const freeWished = freeCount > 0 && freeOrder.length > 0 ? wishedPurposes(freeOrder, freeCount, weightOf, random) : [];
    const available = freeOrder.filter((flag) => hasPurpose(flag));
    const builtRequired = required.filter((flag) => hasPurpose(flag));
    const builtFree = freeCount > 0 ? builtPurposes(freeWished, available, freeCount, weightOf, random) : [];
    const wished = [...required, ...freeWished];
    return {
        wished,
        missing: [...new Set(wished.filter((flag) => !hasPurpose(flag)))],
        built: placingOrder([...builtRequired, ...builtFree], PLAZA_PURPOSES[mapType] ?? [], builtRequired, weightOf, random),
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

/**
 * Plaza buildings first (random order among them), then the buildings of the rules (they must find a place), then the
 * rest weighted by importance.
 */
function placingOrder(flags, plazaFlags, requiredFlags, weightOf, random) {
    const take = (taken, from) => taken.forEach((flag) => from.splice(from.indexOf(flag), 1));
    const rest = [...flags];
    const atPlaza = weightedOrder(plazaFlags.filter((flag) => rest.includes(flag)), () => 1, random);
    take(atPlaza, rest);
    const ruled = [...requiredFlags];
    atPlaza.forEach((flag) => {
        if (ruled.includes(flag)) ruled.splice(ruled.indexOf(flag), 1);
    });
    const byRule = weightedOrder(ruled, () => 1, random);
    take(byRule, rest);
    return [...atPlaza, ...byRule, ...weightedOrder(rest, weightOf, random)];
}
