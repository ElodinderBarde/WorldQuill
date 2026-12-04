const UINT32_RANGE = 2 ** 32;

/**
 * A die with the given number of sides: 1..sides, each side equally likely. Random values from crypto, not from
 * Math.random. Values above the last full multiple of sides are drawn again; otherwise the low sides would come
 * up a little more often (2^32 is not a multiple of 6, 10, 12, 20 or 100).
 */
export function randomDie(sides) {
    const limit = Math.floor(UINT32_RANGE / sides) * sides;
    const value = new Uint32Array(1);
    for (;;) {
        crypto.getRandomValues(value);
        if (value[0] < limit) return (value[0] % sides) + 1;
    }
}
