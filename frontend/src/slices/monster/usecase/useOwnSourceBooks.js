import { useCallback, useEffect, useState } from 'react';
import { deleteOwnSourceBook, getOwnSourceBooks, uploadOwnSourceBook } from '../framework/api/ownSourceBookGateway.js';

const EMPTY_OVERVIEW = { books: [], usedBytes: 0, quotaBytes: 0, maxFileBytes: 0 };
const IDLE = { busy: false, error: '' };
// Text of the progress bar (gallery/ui/UploadProgress).
const PROGRESS_LABEL = 'PDF';

/** Own PDF copies of source books: list with used space, upload with progress, delete. */
export function useOwnSourceBooks() {
    const [overview, setOverview] = useState(EMPTY_OVERVIEW);
    const [loaded, setLoaded] = useState(false);
    const [status, setStatus] = useState(IDLE);
    const [progress, setProgress] = useState(null);

    const load = useCallback(async () => {
        setOverview(await getOwnSourceBooks());
        setLoaded(true);
    }, []);

    const run = useCallback(async (action) => {
        setStatus({ busy: true, error: '' });
        try {
            await action();
            await load();
            setStatus(IDLE);
            return true;
        } catch (err) {
            console.error(err);
            setStatus({ busy: false, error: err?.message || 'Unbekannter Fehler' });
            return false;
        }
    }, [load]);

    useEffect(() => {
        load().catch((err) => setStatus({ busy: false, error: err?.message || 'Quellbücher konnten nicht geladen werden' }));
    }, [load]);

    /** Returns true after a successful upload. */
    const upload = useCallback(async (name, file) => {
        try {
            return await run(() => uploadOwnSourceBook(name.trim(), file,
                (state) => setProgress({ current: 1, total: 1, label: PROGRESS_LABEL, ...state })));
        } finally {
            setProgress(null);
        }
    }, [run]);

    const remove = useCallback((book) => {
        if (!window.confirm(`„${book.name}“ löschen? Das PDF wird vom Server entfernt.`)) return undefined;
        return run(() => deleteOwnSourceBook(book.id));
    }, [run]);

    return { overview, loaded, status, progress, upload, remove };
}
