import { useEffect, useState } from 'react';
import { getMonsterSourcePages, getSourceBookPdf, getSourceBooks } from '../framework/api/monsterGateway.js';

const HTTP_NOT_FOUND = 404;

/**
 * Loads the PDF as object URL: only the pages of the monster, or the whole book (wholeBook).
 * Missing book: the folder where the file belongs. A page beyond the end of the PDF: the message of the server.
 */
export function useSourceBookPdf(monster, wholeBook) {
    const bookName = monster?.sourceBook;
    const monsterId = monster?.id;
    const [state, setState] = useState({ url: null, loading: true, missingIn: null, error: null });

    useEffect(() => {
        let active = true;
        let objectUrl = null;
        setState({ url: null, loading: true, missingIn: null, error: null });
        if (!bookName) {
            setState({ url: null, loading: false, missingIn: null, error: 'Das Monster hat keine Quelle.' });
            return undefined;
        }
        (wholeBook ? getSourceBookPdf(bookName) : getMonsterSourcePages(monsterId))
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
    }, [bookName, monsterId, wholeBook]);

    return state;
}
