// Rolling a parsed dice expression and the text of the result. Pure: the random source comes from outside.
import { KEEP, formatExpression } from './diceExpression.js';

/**
 * @param expression result of parseDiceExpression
 * @param randomDie (sides) => 1..sides
 * @returns {{ notation: string, groups: Array<{ sign: 1|-1, sides: number, rolls: number[], kept: boolean[], subtotal: number }>,
 *   modifier: number, total: number }}
 */
export function rollDice(expression, randomDie) {
    const groups = expression.groups.map((group) => {
        const rolls = Array.from({ length: group.count }, () => randomDie(group.sides));
        const kept = keptDice(rolls, group.keep, group.keepCount);
        const sum = rolls.reduce((total, roll, index) => total + (kept[index] ? roll : 0), 0);
        return { sign: group.sign, sides: group.sides, rolls, kept, subtotal: group.sign * sum };
    });
    const total = groups.reduce((sum, group) => sum + group.subtotal, expression.modifier);
    return { notation: formatExpression(expression), groups, modifier: expression.modifier, total };
}

/** Marks the dice that count. Equal values: the earlier die counts first. */
function keptDice(rolls, keep, keepCount) {
    if (keep === KEEP.ALL) return rolls.map(() => true);
    const direction = keep === KEEP.HIGHEST ? -1 : 1;
    const order = rolls.map((roll, index) => index).sort((a, b) => direction * (rolls[a] - rolls[b]) || a - b);
    const chosen = new Set(order.slice(0, keepCount));
    return rolls.map((roll, index) => chosen.has(index));
}

/** "4W6kh3: 6, (2), 5, 4 = 15" and "1W20+5: 12 +5 = 17". Dice that do not count stand in brackets. */
export function formatRoll(roll) {
    const dice = roll.groups.map((group, index) => {
        const values = group.rolls.map((value, die) => (group.kept[die] ? `${value}` : `(${value})`)).join(', ');
        if (group.sign < 0) return `−[${values}]`;
        return index === 0 ? values : `+ ${values}`;
    }).join(' ');
    const modifier = roll.modifier ? ` ${roll.modifier > 0 ? '+' : '−'}${Math.abs(roll.modifier)}` : '';
    return `${roll.notation}: ${dice}${modifier} = ${roll.total}`;
}
