// How a world shows prices (campaign.currencyMode). The prices stay in copper. Pure functions.
import { CURRENCY_MODE } from '@/core/usecase/coins.js';

// example: placeholder of a price input.
export const CURRENCY_MODES = [
    { key: CURRENCY_MODE.COINS, label: 'Münzen', title: 'Preise in Gold, Silber und Kupfer, z. B. 2 GM 5 SM', example: 'z. B. 2 GM 5 SM' },
    { key: CURRENCY_MODE.GOLD_ONLY, label: 'Nur Gold', title: 'Preise nur in Gold, z. B. 2,5 GM', example: 'z. B. 2,5' },
];

export const currencyModeExample = (mode) => CURRENCY_MODES.find((entry) => entry.key === mode)?.example ?? '';

/** Currency mode of the world with this id; without world or from an older backend: coins. */
export const currencyModeOfWorld = (worlds, worldId) =>
    worlds.find((world) => world.id === worldId)?.currencyMode ?? CURRENCY_MODE.COINS;
