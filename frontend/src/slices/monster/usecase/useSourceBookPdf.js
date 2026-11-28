import { useEffect, useState } from 'react';
import { getSourceBookPdf, getSourceBooks } from '../framework/api/monsterGateway.js';

const HTTP_NOT_FOUND = 404;

/** Loads the PDF of the source book as object URL; missing: the folder where the file belongs. */
export function useSourceBookPdf(bookName) {
    const [state, setState] = useState({ url: null, loading: true, missingIn: null, error: null });

    useEffect(() => {
        let active = true;
        let objectUrl = null;
        setState({ url: null, loading: true, missingIn: null, error: null });
        if (!bookName) {
            setState({ url: null, loading: false, missingIn: null, error: 'Das Monster hat keine Quelle.' });
            return undefined;
        }
        getSourceBookPdf(bookName)
            .then((blob) => {
                if (!active) return;
                objectUrl = URL.createObjectURL(blob);
                setState({ url: objectUrl, loading: false, missingIn: null, error: null });
            })
            .catch(async (err) => {
                if (!active) return;
                if (err?.status === HTTP_NOT_FOUND) {
                    const info = await getSourceBooks().catch(() => null);
                    if (active) setState({ url: null, loading: false, missingIn: info?.location ?? 'data/source-books', error: null });
                } else {
                    setState({ url: null, loading: false, missingIn: null, error: err?.message ?? 'PDF konnte nicht geladen werden.' });
                }
            });
        return () => {
            active = false;
            if (objectUrl) URL.revokeObjectURL(objectUrl);
        };
    }, [bookName]);

    return state;
}
