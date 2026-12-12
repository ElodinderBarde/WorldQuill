import { useCallback, useMemo, useState } from 'react';
import { withPosition } from './shopPositions.js';

const NO_POSITIONS = [];

/**
 * A loaded position list plus the own positions that the user created on this page (OwnPositionQuickAdd),
 * so a new position is selectable at once without loading the list again.
 */
export function useAddedPositions(loaded) {
    const [added, setAdded] = useState(NO_POSITIONS);
    const positions = useMemo(() => added.reduce(withPosition, loaded ?? NO_POSITIONS), [loaded, added]);
    const add = useCallback((position) => setAdded((current) => [...current, position]), []);
    return { positions, add };
}
