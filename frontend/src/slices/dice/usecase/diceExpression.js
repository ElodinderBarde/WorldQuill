// Dice notation of the dice roller. Pure.
// "1W20+5", "2W6+1W4-1", "W8" (one die), "4W6kh3" (keep the highest 3), "2W20kl" (keep the lowest one).
// W or d, upper or lower case; spaces do not count.

export const DIE_SIDES = [4, 6, 8, 10, 12, 20, 100];
// All dice of one roll together: more dice make the 3D throw slow and the result hard to read.
export const MAX_DICE = 20;
const MAX_MODIFIER = 999;

export const KEEP = { ALL: 'all', HIGHEST: 'highest', LOWEST: 'lowest' };
const KEEP_BY_LETTER = { h: KEEP.HIGHEST, l: KEEP.LOWEST };
const LETTER_BY_KEEP = { [KEEP.HIGHEST]: 'h', [KEEP.LOWEST]: 'l' };

export const ADVANTAGE = '2W20kh1';
export const DISADVANTAGE = '2W20kl1';

// One term with its sign: a group of dice (count, sides, keep) or a number.
const TERM = /([+-]?)(?:(\d{0,2})d(\d{1,3})(?:k([hl])(\d{0,2}))?|(\d{1,3}))/y;

const error = (message) => ({ error: message });

/**
 * @returns {{ expression: { groups: Array<{ sign: 1|-1, count: number, sides: number, keep: string, keepCount: number }>,
 *   modifier: number } } | { error: string }}
 */
export function parseDiceExpression(text) {
    const compact = (text ?? '').replace(/\s+/g, '').toLowerCase().replaceAll('w', 'd');
    if (!compact) return error('Gib eine Würfelnotation ein, zum Beispiel 1W20+5.');
    const groups = [];
    let modifier = 0;
    TERM.lastIndex = 0;
    while (TERM.lastIndex < compact.length) {
        const start = TERM.lastIndex;
        const match = TERM.exec(compact);
        // Every term after the first needs its sign: "2d6 3" is not "2d6+3".
        if (!match || match[0] === '' || (start > 0 && !match[1])) {
            return error(`Unbekannte Notation ab „${compact.slice(start)}“.`);
        }
        const sign = match[1] === '-' ? -1 : 1;
        if (match[6] !== undefined) {
            modifier += sign * Number.parseInt(match[6], 10);
            continue;
        }
        const group = toGroup(sign, match);
        if (group.error) return group;
        groups.push(group);
    }
    return check(groups, modifier);
}

function toGroup(sign, match) {
    const count = match[2] ? Number.parseInt(match[2], 10) : 1;
    const sides = Number.parseInt(match[3], 10);
    if (!DIE_SIDES.includes(sides)) {
        return error(`Einen W${sides} gibt es nicht. Möglich: ${DIE_SIDES.map((side) => `W${side}`).join(', ')}.`);
    }
    if (count < 1) return error('Ein Würfelwurf braucht mindestens einen Würfel.');
    const keep = match[4] ? KEEP_BY_LETTER[match[4]] : KEEP.ALL;
    const keepCount = match[5] ? Number.parseInt(match[5], 10) : (match[4] ? 1 : count);
    if (keepCount < 1 || keepCount > count) {
        return error(`Behalten geht nur für 1 bis ${count} Würfel.`);
    }
    return { sign, count, sides, keep, keepCount };
}

function check(groups, modifier) {
    if (groups.length === 0) return error('Die Notation enthält keinen Würfel.');
    const dice = groups.reduce((sum, group) => sum + group.count, 0);
    if (dice > MAX_DICE) return error(`Höchstens ${MAX_DICE} Würfel pro Wurf.`);
    if (Math.abs(modifier) > MAX_MODIFIER) return error(`Der Bonus darf höchstens ${MAX_MODIFIER} sein.`);
    return { expression: { groups, modifier } };
}

/** "4W6kh3+1W4-1": the notation as the app writes it. */
export function formatExpression({ groups, modifier }) {
    const terms = groups.map((group, index) => {
        const sign = group.sign < 0 ? '-' : (index > 0 ? '+' : '');
        const keep = group.keep === KEEP.ALL ? '' : `k${LETTER_BY_KEEP[group.keep]}${group.keepCount}`;
        return `${sign}${group.count}W${group.sides}${keep}`;
    });
    if (modifier) terms.push(modifier > 0 ? `+${modifier}` : `${modifier}`);
    return terms.join('');
}
