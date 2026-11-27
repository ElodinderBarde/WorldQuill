import { useEffect, useState } from 'react';

export const DEFAULT_DEBOUNCE_MS = 300;

/** Returns the value only after it stayed unchanged for delayMs (for example while the user types). */
export function useDebouncedValue(value, delayMs = DEFAULT_DEBOUNCE_MS) {
    const [debounced, setDebounced] = useState(value);

    useEffect(() => {
        const timer = setTimeout(() => setDebounced(value), delayMs);
        return () => clearTimeout(timer);
    }, [value, delayMs]);

    return debounced;
}
