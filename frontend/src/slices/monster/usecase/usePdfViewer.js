import { useCallback, useState } from 'react';

/** Holds the monster whose source pages are shown. */
export function usePdfViewer() {
    const [pdfMonster, setPdfMonster] = useState(null);

    const open = useCallback((monster) => {
        if (monster) setPdfMonster(monster);
    }, []);

    const close = useCallback(() => setPdfMonster(null), []);

    return { pdfMonster, isOpen: pdfMonster !== null, open, close };
}
