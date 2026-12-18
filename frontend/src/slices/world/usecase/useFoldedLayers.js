import { useState } from 'react';

/** Folded layers of one list (set of layer keys); not stored, every list starts open. */
export function useFoldedLayers() {
    const [folded, setFolded] = useState(() => new Set());
    const toggle = (key) => setFolded((current) => {
        const next = new Set(current);
        if (next.has(key)) next.delete(key);
        else next.add(key);
        return next;
    });
    return { isOpen: (key) => !folded.has(key), toggle };
}
