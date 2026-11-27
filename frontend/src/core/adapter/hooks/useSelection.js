import { useCallback, useState } from 'react';

/**
 * Holds one selected entry.
 *
 * @param {any} initialSelection
 */
export function useSelection(initialSelection = null) {
    const [selected, setSelected] = useState(initialSelection);

    const select = useCallback((entry) => setSelected(entry), []);
    const clear = useCallback(() => setSelected(null), []);

    return { selected, select, clear };
}
