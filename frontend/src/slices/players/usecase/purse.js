// Coins of a character or of the party (backend Purse). Pure functions.
// D&D coins have own fields; the coins of own units of a world are in purse.custom (code -> count).
import { CURRENCY_MODE, formatCopper } from '../../../core/usecase/coins.js';

export const COINS = [
    { key: 'platinum', label: 'PM', title: 'Platinmünzen', copper: 1000 },
    { key: 'gold', label: 'GM', title: 'Goldmünzen', copper: 100 },
    { key: 'electrum', label: 'EM', title: 'Elektrummünzen', copper: 50 },
    { key: 'silver', label: 'SM', title: 'Silbermünzen', copper: 10 },
    { key: 'copper', label: 'KM', title: 'Kupfermünzen', copper: 1 },
];

export const EMPTY_PURSE = { platinum: 0, gold: 0, electrum: 0, silver: 0, copper: 0, custom: {} };

const usesOwnUnits = (currency) => currency?.mode === CURRENCY_MODE.CUSTOM && currency.units?.length > 0;

/** Coins the purse editor shows: the own units of a CUSTOM world, otherwise the D&D coins. */
export function purseCoins(currency) {
    if (!usesOwnUnits(currency)) return COINS;
    return [...currency.units]
        .sort((left, right) => right.copper - left.copper)
        .map((unit) => ({ key: unit.code, label: unit.code, title: unit.name, copper: unit.copper, custom: true }));
}

const count = (value) => Math.max(0, Math.floor(Number(value)) || 0);

export const coinCount = (purse, coin) => (coin.custom ? count(purse?.custom?.[coin.key]) : count(purse?.[coin.key]));

/** Purse with a new count of one coin. */
export function withCoinCount(purse, coin, value) {
    const current = toPurse(purse);
    return coin.custom
        ? { ...current, custom: { ...current.custom, [coin.key]: count(value) } }
        : { ...current, [coin.key]: count(value) };
}

/** All D&D coins as numbers and the own coins without empty units. */
export function toPurse(purse) {
    const custom = Object.fromEntries(Object.entries(purse?.custom ?? {}).map(([code, value]) => [code, count(value)]).filter(([, value]) => value > 0));
    return { ...Object.fromEntries(COINS.map(({ key }) => [key, count(purse?.[key])])), custom };
}

const valueInCopper = (purse, coins) => coins.reduce((sum, coin) => sum + coinCount(purse, coin) * coin.copper, 0);

/** Value of the shown coins: "12,35 GM" (D&D) or "2 KR 5 HE" (own currency). */
export function formatValue(purse, currency) {
    const coins = purseCoins(currency);
    return usesOwnUnits(currency)
        ? formatCopper(valueInCopper(purse, coins), CURRENCY_MODE.CUSTOM, currency.units)
        : formatCopper(valueInCopper(purse, coins), CURRENCY_MODE.GOLD_ONLY);
}

/** Short text of the shown coins that are not 0, e.g. "3 GM 5 SM"; "-" for an empty purse. */
export function formatPurse(purse, currency) {
    const parts = purseCoins(currency).filter((coin) => coinCount(purse, coin) > 0).map((coin) => `${coinCount(purse, coin)} ${coin.label}`);
    return parts.length ? parts.join(' ') : '-';
}

/** D&D coins a purse still holds while the world uses own units ("3 GM 2 SM"); empty text when none. */
export function hiddenDndCoins(purse, currency) {
    if (!usesOwnUnits(currency)) return '';
    const text = formatPurse(purse, null);
    return text === '-' ? '' : text;
}

export const isSamePurse = (left, right) => JSON.stringify(toPurse(left)) === JSON.stringify(toPurse(right));

/** Adds the change to one coin; a coin never gets negative (null = not enough coins). */
export function changeCoin(purse, coin, change) {
    const next = (purse?.[coin] ?? 0) + change;
    return next < 0 ? null : { ...toPurse(purse), [coin]: next };
}
