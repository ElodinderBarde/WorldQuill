// The dice of a roll for the 3D view. Pure.

const PERCENT = 100;
const TENS = 10;

/**
 * Notation of the 3D library ("1d20+1d20+1d100+1d10") and the value of each die, in the same order.
 * A W100 is shown as a tens die (00 to 90) plus a ones die (0 to 9): "00" with "0" is 100, as on the table.
 * Every die is shown, also the ones that do not count.
 *
 * @param roll result of rollDice
 * @returns {{ notation: string, values: number[] }}
 */
export function toAnimation(roll) {
    const dice = roll.groups.flatMap((group) => group.rolls.flatMap((value) => animatedDice(group.sides, value)));
    return { notation: dice.map((die) => `1${die.type}`).join('+'), values: dice.map((die) => die.value) };
}

function animatedDice(sides, value) {
    if (sides !== PERCENT) return [{ type: `d${sides}`, value }];
    const rest = value % PERCENT;
    return [
        { type: 'd100', value: Math.floor(rest / TENS) * TENS },
        { type: 'd10', value: rest % TENS },
    ];
}
