// Coins of a character or of the party (backend Purse). Pure functions.

export const COINS = [
    { key: 'platinum', label: 'PM', title: 'Platinmünzen' },
    { key: 'gold', label: 'GM', title: 'Goldmünzen' },
    { key: 'electrum', label: 'EM', title: 'Elektrummünzen' },
    { key: 'silver', label: 'SM', title: 'Silbermünzen' },
    { key: 'copper', label: 'KM', title: 'Kupfermünzen' },
];

const COPPER_PER = { platinum: 1000, gold: 100, electrum: 50, silver: 10, copper: 1 };

export const EMPTY_PURSE = { platinum: 0, gold: 0, electrum: 0, silver: 0, copper: 0 };

export const toPurse = (purse) => Object.fromEntries(COINS.map(({ key }) => [key, Math.max(0, Number(purse?.[key]) || 0)]));

/** Value in gold pieces with two decimals, e.g. "12.35 GM". */
export function formatValue(purse) {
    const copper = COINS.reduce((sum, { key }) => sum + (Number(purse?.[key]) || 0) * COPPER_PER[key], 0);
    return `${(copper / COPPER_PER.gold).toFixed(2)} GM`;
}

/** Short text of the coins that are not 0, e.g. "3 GM 5 SM"; "-" for an empty purse. */
export function formatPurse(purse) {
    const parts = COINS.filter(({ key }) => (purse?.[key] ?? 0) > 0).map(({ key, label }) => `${purse[key]} ${label}`);
    return parts.length ? parts.join(' ') : '-';
}

/** Adds the change to one coin; a coin never gets negative (false = not enough coins). */
export function changeCoin(purse, coin, change) {
    const next = (purse?.[coin] ?? 0) + change;
    return next < 0 ? null : { ...toPurse(purse), [coin]: next };
}
