import { useMemo } from 'react';
import { formatCopper, parseCopper } from '@/core/usecase/coins.js';
import { currencyExample, currencyOfWorld } from './currencyMode.js';
import { useWorlds } from './worldsContext.js';

/**
 * Prices in the currency of the active world: format(copper) gives "2 GM 5 SM", "2,5 GM" or "2 KR 5 HE",
 * parse(text) reads an input of the user ({ copper } or { error }), example is the placeholder of a price input.
 * units: own units of the world (mode CUSTOM).
 */
export function useCurrency() {
    const { worlds, activeWorldId } = useWorlds();
    const { mode, units } = currencyOfWorld(worlds, activeWorldId);
    const unitsKey = JSON.stringify(units);
    return useMemo(() => ({
        mode,
        units,
        example: currencyExample({ mode, units }),
        format: (copper) => formatCopper(copper, mode, units),
        parse: (text) => parseCopper(text, mode, units),
    }), [mode, unitsKey]); // eslint-disable-line react-hooks/exhaustive-deps -- units is a new array on every reload
}
