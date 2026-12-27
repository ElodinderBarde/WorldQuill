// How a world shows prices (campaign.currencyMode, campaign.currencyUnits). The prices stay in copper. Pure functions.
import { CURRENCY_MODE, exampleOf, inputUnits } from '../../../core/usecase/coins.js';

// example: placeholder of a price input (CUSTOM: built from the own units, see currencyExample).
export const CURRENCY_MODES = [
    { key: CURRENCY_MODE.COINS, label: 'Münzen', title: 'Preise in Gold, Silber und Kupfer, z. B. 2 GM 5 SM', example: 'z. B. 2 GM 5 SM' },
    { key: CURRENCY_MODE.GOLD_ONLY, label: 'Nur Gold', title: 'Preise nur in Gold, z. B. 2,5 GM', example: 'z. B. 2,5' },
    { key: CURRENCY_MODE.CUSTOM, label: 'Eigene Währung', title: 'Eigene Münzen mit Wert in Kupfer, z. B. Krone und Heller', example: '' },
];

export const currencyModeExample = (mode) => CURRENCY_MODES.find((entry) => entry.key === mode)?.example ?? '';

/** Placeholder of a price input; CUSTOM uses the own units ("z. B. 2 KR 5 HE"). */
export function currencyExample(currency) {
    if (currency.mode === CURRENCY_MODE.CUSTOM && currency.units.length > 0) {
        return `z. B. ${exampleOf(inputUnits(currency.mode, currency.units))}`;
    }
    return currencyModeExample(currency.mode === CURRENCY_MODE.CUSTOM ? CURRENCY_MODE.COINS : currency.mode);
}

/** Currency mode of the world with this id; without world or from an older backend: coins. */
export const currencyModeOfWorld = (worlds, worldId) =>
    worlds.find((world) => world.id === worldId)?.currencyMode ?? CURRENCY_MODE.COINS;

/** { mode, units } of the world with this id; units = own units (empty without). */
export function currencyOfWorld(worlds, worldId) {
    const world = worlds.find((entry) => entry.id === worldId);
    return { mode: world?.currencyMode ?? CURRENCY_MODE.COINS, units: world?.currencyUnits ?? [] };
}

export const MAX_UNITS = 8;
const CODE = /^\p{L}{1,6}$/u;
const MAX_NAME_LENGTH = 40;

/**
 * Checks the draft of the own units (same rules as the backend, CurrencyUnits): 1 to 8 units, code 1 to 6 letters,
 * name 1 to 40 characters, value at least 1 copper piece, no code and no value twice.
 * Returns { units } (cleaned) or { error }.
 */
export function validateUnits(draft) {
    if (!draft.length) return { error: 'Eine eigene Währung braucht mindestens eine Einheit.' };
    if (draft.length > MAX_UNITS) return { error: `Eine Währung hat höchstens ${MAX_UNITS} Einheiten.` };
    const units = draft.map((unit) => ({ code: String(unit.code ?? '').trim(), name: String(unit.name ?? '').trim(), copper: Number(unit.copper) }));
    const wrong = units.find((unit) => !CODE.test(unit.code) || !unit.name || unit.name.length > MAX_NAME_LENGTH
        || !Number.isInteger(unit.copper) || unit.copper < 1);
    if (wrong) return { error: `Einheit „${wrong.code || wrong.name || '?'}“: Kürzel 1–6 Buchstaben, Name nötig, Wert ganze Zahl ab 1 KM.` };
    const codes = units.map((unit) => unit.code.toUpperCase());
    if (new Set(codes).size !== codes.length) return { error: 'Ein Kürzel kommt zweimal vor.' };
    if (new Set(units.map((unit) => unit.copper)).size !== units.length) return { error: 'Zwei Einheiten haben denselben Wert.' };
    return { units: [...units].sort((left, right) => right.copper - left.copper) };
}
