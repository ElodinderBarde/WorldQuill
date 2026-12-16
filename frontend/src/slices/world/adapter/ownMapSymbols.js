// Own symbols of the map markers (uploaded per user). A marker stores the flag "eigen:<key>".
// The symbols load once per page; this registry gives the pure functions of mapMarkerView their image and name.

export const OWN_FLAG_PREFIX = 'eigen:';

export const isOwnFlag = (flag) => typeof flag === 'string' && flag.startsWith(OWN_FLAG_PREFIX);

const symbolByFlag = new Map();

/** symbols: [{ flag, name, src }]; src null while the image loads. Replaces the registry. */
export function registerOwnSymbols(symbols) {
    symbolByFlag.clear();
    symbols.forEach((symbol) => symbolByFlag.set(symbol.flag, symbol));
}

/** { flag, name, src } of an own flag, or null (unknown or deleted symbol). */
export const ownSymbolOf = (flag) => (isOwnFlag(flag) ? symbolByFlag.get(flag) ?? null : null);

/** Own symbols for a picker: [{ key, label, src }], sorted by name. */
export const ownSymbolFlags = () => [...symbolByFlag.values()]
    .map((symbol) => ({ key: symbol.flag, label: symbol.name, src: symbol.src }))
    .sort((left, right) => left.label.localeCompare(right.label, 'de', { sensitivity: 'base' }));

const DELETED_LABEL = 'Eigenes Symbol (gelöscht)';

/** Name of an own flag; a deleted symbol keeps a readable name. */
export const ownSymbolLabel = (flag) => ownSymbolOf(flag)?.name ?? DELETED_LABEL;

/** Name without extension of an uploaded file, as default name of the symbol. */
export function defaultSymbolName(fileName, maxLength) {
    const base = (fileName ?? '').replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
    return (base || 'Symbol').slice(0, maxLength);
}
