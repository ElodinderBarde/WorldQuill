// Coins of the official rules, own currencies and prices in copper pieces (the unit of the backend). Pure functions.
// 1 PM = 10 GM = 20 EM = 100 SM = 1000 KM. Own units have a value in copper pieces, so stored prices keep their meaning.

/** How a world shows prices (campaign.currencyMode). CUSTOM: own units of the world (campaign.currencyUnits). */
export const CURRENCY_MODE = Object.freeze({ COINS: 'COINS', GOLD_ONLY: 'GOLD_ONLY', CUSTOM: 'CUSTOM' });

export const COPPER_PER_COIN = Object.freeze({ PM: 1000, GM: 100, EM: 50, SM: 10, KM: 1 });
/** The coins of the official rules as units { code, name, copper }, from the largest value down. */
export const DND_UNITS = Object.freeze([
    { code: 'PM', name: 'Platinmünzen', copper: 1000 },
    { code: 'GM', name: 'Goldmünzen', copper: 100 },
    { code: 'EM', name: 'Elektrummünzen', copper: 50 },
    { code: 'SM', name: 'Silbermünzen', copper: 10 },
    { code: 'KM', name: 'Kupfermünzen', copper: 1 },
]);
// The price lists of the rules use gold, silver and copper; platinum and electrum are only accepted as input.
const SHOWN_COINS = ['GM', 'SM', 'KM'];
const GOLD = 'GM';
/** Largest price: INT column of the database. */
export const MAX_COPPER = 2147483647;
const NO_PRICE = '–';
const GOLD_DECIMALS = 2;
// Same number format as the German rules: 10.000 GM, 0,05 GM.
const NUMBER_FORMAT = new Intl.NumberFormat('de-DE', { maximumFractionDigits: GOLD_DECIMALS });
// One amount: number (digits, thousands points or apostrophes, decimal comma or point) and an optional unit.
const AMOUNT = /\s*([\d.,'’]+)\s*(\p{L}*)\s*\+?\s*/uy;
const THOUSANDS_POINTS = /^\d{1,3}(\.\d{3})+$/;
const PLAIN_NUMBER = /^\d+(\.\d+)?$/;
const DECIMAL_BASE = 10;

const byValueDown = (units) => [...units].sort((left, right) => right.copper - left.copper);
const isCustom = (mode, units) => mode === CURRENCY_MODE.CUSTOM && units?.length > 0;

/** Units a price is shown in. Without own units a CUSTOM world shows coins. */
function shownUnits(mode, units) {
    if (isCustom(mode, units)) return byValueDown(units);
    return DND_UNITS.filter((unit) => SHOWN_COINS.includes(unit.code));
}

/**
 * Units a price input may use and the unit of a number without unit (the first one).
 * COINS: all coins, gold first; GOLD_ONLY: gold; CUSTOM: the own units, the largest first.
 */
export function inputUnits(mode, units) {
    if (isCustom(mode, units)) return byValueDown(units);
    const gold = DND_UNITS.find((unit) => unit.code === GOLD);
    return mode === CURRENCY_MODE.GOLD_ONLY ? [gold] : [gold, ...DND_UNITS.filter((unit) => unit !== gold)];
}

/**
 * Text of a price: "2 GM 5 SM" (COINS), "2,5 GM" (GOLD_ONLY) or "2 KR 5 HE" (CUSTOM); "–" without price.
 * A rest below the smallest own unit is shown as decimal of that unit ("0,05 KR").
 *
 * @param {number|null|undefined} copper price in copper pieces
 * @param {string} mode CURRENCY_MODE
 * @param {{code: string, copper: number}[]} units own units of the world (CUSTOM only)
 */
export function formatCopper(copper, mode = CURRENCY_MODE.COINS, units = []) {
    if (copper == null) return NO_PRICE;
    const shown = shownUnits(mode, units);
    const smallest = shown[shown.length - 1];
    if (!isCustom(mode, units) && (mode === CURRENCY_MODE.GOLD_ONLY || copper === 0)) {
        return `${NUMBER_FORMAT.format(copper / COPPER_PER_COIN[GOLD])} ${GOLD}`;
    }
    if (copper === 0) return `0 ${smallest.code}`;
    const { rest, parts } = shown.reduce(({ rest: left, parts: done }, unit) => {
        const count = Math.floor(left / unit.copper);
        return {
            rest: left - count * unit.copper,
            parts: count > 0 ? [...done, { unit, count }] : done,
        };
    }, { rest: copper, parts: [] });
    if (rest > 0) {
        const last = parts[parts.length - 1];
        const fraction = rest / smallest.copper;
        if (last?.unit === smallest) last.count += fraction;
        else parts.push({ unit: smallest, count: fraction });
    }
    return parts.map(({ unit, count }) => `${NUMBER_FORMAT.format(count)} ${unit.code}`).join(' ');
}

/**
 * Reads a price input: "2 GM 5 SM", "2,5 GM", "1.500 GM", "3 SM + 4 KM" or with own units "2 KR 5 HE".
 * A number without unit counts in the first unit of inputUnits (gold, or the largest own unit).
 * GOLD_ONLY accepts gold only ("0,05" or "0,05 GM").
 *
 * @returns {{ copper: number } | { error: string }}
 */
export function parseCopper(text, mode = CURRENCY_MODE.COINS, units = []) {
    const input = String(text ?? '').trim();
    if (!input) return { error: 'Der Preis fehlt.' };
    const allowed = inputUnits(mode, units);
    AMOUNT.lastIndex = 0;
    let copper = 0;
    while (AMOUNT.lastIndex < input.length) {
        const start = AMOUNT.lastIndex;
        const match = AMOUNT.exec(input);
        if (!match) return { error: `Nicht lesbar ab „${input.slice(start)}“. Beispiel: ${exampleOf(allowed)}.` };
        const amount = amountInCopper(match[1], match[2], mode, allowed);
        if (amount.error) return amount;
        copper += amount.copper;
    }
    if (copper > MAX_COPPER) return { error: 'Der Preis ist zu gross.' };
    return { copper };
}

/** "2 KR 5 HE": example of a price input with the two largest units. */
export function exampleOf(units) {
    const [first, second] = units;
    return second ? `2 ${first.code} 5 ${second.code}` : `2 ${first.code}`;
}

function amountInCopper(numberText, unitText, mode, allowed) {
    const unit = unitText ? allowed.find((entry) => entry.code.toUpperCase() === unitText.toUpperCase()) : allowed[0];
    if (!unit) {
        if (mode === CURRENCY_MODE.GOLD_ONLY && unitText.toUpperCase() in COPPER_PER_COIN) {
            return { error: 'In dieser Welt gelten nur Goldpreise, zum Beispiel 0,05 oder 2,5 GM.' };
        }
        return { error: `Unbekannte Münze „${unitText}“. Erlaubt: ${allowed.map((entry) => entry.code).join(', ')}.` };
    }
    const number = plainNumber(numberText);
    if (number == null) return { error: `„${numberText}“ ist keine Zahl.` };
    const [whole, fraction = ''] = number.split('.');
    const scale = DECIMAL_BASE ** fraction.length;
    const fractionCopper = Number(fraction || 0) * unit.copper;
    if (fractionCopper % scale !== 0) {
        return { error: isCustom(mode, allowed) ? 'Der Betrag ist feiner als die kleinste Münze.' : 'Der kleinste Betrag ist 1 KM (0,01 GM).' };
    }
    return { copper: Number(whole) * unit.copper + fractionCopper / scale };
}

/** "1.500" and "1'500" are thousands, "2,5" and "2.5" decimals. Returns "1500" or "2.5", or null. */
function plainNumber(text) {
    const digits = text.replace(/['’]/g, '');
    const withoutThousands = digits.includes(',') || THOUSANDS_POINTS.test(digits) ? digits.replace(/\./g, '') : digits;
    const number = withoutThousands.replace(',', '.');
    return PLAIN_NUMBER.test(number) ? number : null;
}

/** Order of two prices; items without price come last in both directions. */
export function comparePrices(left, right, descending = false) {
    if (left == null || right == null) return (left == null) - (right == null);
    return descending ? right - left : left - right;
}
