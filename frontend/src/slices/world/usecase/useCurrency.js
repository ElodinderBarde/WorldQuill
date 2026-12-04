import { useMemo } from 'react';
import { formatCopper, parseCopper } from '@/core/usecase/coins.js';
import { currencyModeExample, currencyModeOfWorld } from './currencyMode.js';
import { useWorlds } from './worldsContext.js';

/**
 * Prices in the currency of the active world: format(copper) gives "2 GM 5 SM" or "2,5 GM", parse(text) reads an
 * input of the user ({ copper } or { error }), example is the placeholder of a price input.
 */
export function useCurrency() {
    const { worlds, activeWorldId } = useWorlds();
    const mode = currencyModeOfWorld(worlds, activeWorldId);
    return useMemo(() => ({
        mode,
        example: currencyModeExample(mode),
        format: (copper) => formatCopper(copper, mode),
        parse: (text) => parseCopper(text, mode),
    }), [mode]);
}
