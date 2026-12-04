// Coins of the official rules and prices in copper pieces (the unit of the backend). Pure functions.
// 1 PM = 10 GM = 20 EM = 100 SM = 1000 KM.

/** How a world shows prices (campaign.currencyMode). */
export const CURRENCY_MODE = Object.freeze({ COINS: 'COINS', GOLD_ONLY: 'GOLD_ONLY' });

export const COPPER_PER_COIN = Object.freeze({ PM: 1000, GM: 100, EM: 50, SM: 10, KM: 1 });
// The price lists of the rules use gold, silver and copper; platinum and electrum are only accepted as input.
const SHOWN_COINS = ['GM', 'SM', 'KM'];
const GOLD = 'GM';
/** Largest price: INT column of the database. */
export const MAX_COPPER = 2147483647;
const NO_PRICE = '–';
const GOLD_DECIMALS = 2;
// Same number format as the German rules: 10.000 GM, 0,05 GM.
const NUMBER_FORMAT = new Intl.NumberFormat('de-DE', { maximumFractionDigits: GOLD_DECIMALS });
// One amount: number (digits, thousands points or apostrophes, decimal comma or point) and an optional coin.
const AMOUNT = /\s*([\d.,'’]+)\s*([a-zA-Z]*)\s*\+?\s*/y;
const THOUSANDS_POINTS = /^\d{1,3}(\.\d{3})+$/;
const PLAIN_NUMBER = /^\d+(\.\d+)?$/;
const DECIMAL_BASE = 10;

/**
 * Text of a price: "2 GM 5 SM" (COINS) or "2,5 GM" (GOLD_ONLY); "–" without price.
 *
 * @param {number|null|undefined} copper price in copper pieces
 * @param {string} mode CURRENCY_MODE
 */
export function formatCopper(copper, mode = CURRENCY_MODE.COINS) {
    if (copper == null) return NO_PRICE;
    if (mode === CURRENCY_MODE.GOLD_ONLY || copper === 0) {
        return `${NUMBER_FORMAT.format(copper / COPPER_PER_COIN[GOLD])} ${GOLD}`;
    }
    const { parts } = SHOWN_COINS.reduce(({ rest, parts: shown }, coin) => {
        const count = Math.floor(rest / COPPER_PER_COIN[coin]);
        return {
            rest: rest - count * COPPER_PER_COIN[coin],
            parts: count > 0 ? [...shown, `${NUMBER_FORMAT.format(count)} ${coin}`] : shown,
        };
    }, { rest: copper, parts: [] });
    return parts.join(' ');
}

/**
 * Reads a price input: "2 GM 5 SM", "2,5 GM", "1.500 GM", "3 SM + 4 KM". A number without coin is gold.
 * GOLD_ONLY accepts gold only ("0,05" or "0,05 GM").
 *
 * @returns {{ copper: number } | { error: string }}
 */
export function parseCopper(text, mode = CURRENCY_MODE.COINS) {
    const input = String(text ?? '').trim();
    if (!input) return { error: 'Der Preis fehlt.' };
    AMOUNT.lastIndex = 0;
    let copper = 0;
    while (AMOUNT.lastIndex < input.length) {
        const start = AMOUNT.lastIndex;
        const match = AMOUNT.exec(input);
        if (!match) return { error: `Nicht lesbar ab „${input.slice(start)}“. Beispiel: 2 GM 5 SM.` };
        const amount = amountInCopper(match[1], match[2], mode);
        if (amount.error) return amount;
        copper += amount.copper;
    }
    if (copper > MAX_COPPER) return { error: 'Der Preis ist zu gross.' };
    return { copper };
}

function amountInCopper(numberText, coinText, mode) {
    const coin = coinText ? coinText.toUpperCase() : GOLD;
    if (!(coin in COPPER_PER_COIN)) return { error: `Unbekannte Münze „${coinText}“. Erlaubt: KM, SM, EM, GM, PM.` };
    if (mode === CURRENCY_MODE.GOLD_ONLY && coin !== GOLD) {
        return { error: 'In dieser Welt gelten nur Goldpreise, zum Beispiel 0,05 oder 2,5 GM.' };
    }
    const number = plainNumber(numberText);
    if (number == null) return { error: `„${numberText}“ ist keine Zahl.` };
    const [whole, fraction = ''] = number.split('.');
    const scale = DECIMAL_BASE ** fraction.length;
    const fractionCopper = Number(fraction || 0) * COPPER_PER_COIN[coin];
    if (fractionCopper % scale !== 0) return { error: 'Der kleinste Betrag ist 1 KM (0,01 GM).' };
    return { copper: Number(whole) * COPPER_PER_COIN[coin] + fractionCopper / scale };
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
