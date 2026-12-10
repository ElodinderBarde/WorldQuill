import { useCallback, useEffect, useRef, useState } from 'react';

import { getMap, saveMapDocument, saveMapPreview } from '../framework/api/mapGateway.js';

export const SAVE_STATUS = Object.freeze({
    SAVED: 'SAVED', PENDING: 'PENDING', SAVING: 'SAVING', ERROR: 'ERROR', CONFLICT: 'CONFLICT',
});

// Short pause after the last change, so a drag or a stroke is saved once and not per mouse move.
const SAVE_DELAY_MS = 1200;
const RETRY_DELAY_MS = 8000;
// The preview picture costs a canvas export; once every half minute is enough for the list.
const PREVIEW_INTERVAL_MS = 30000;
const HTTP_CONFLICT = 409;

/**
 * Autosave of a draft on the server. Saves the whole document after a short pause, with the version for optimistic
 * locking. A conflict (another tab saved) stops saving until the user decides: reload or overwrite.
 * previewProvider: ref to a function that returns a PNG Blob of the map (set by the canvas).
 */
export function useAutosave({ mapId, document, initialVersion, enabled, previewProvider }) {
    const [status, setStatus] = useState(SAVE_STATUS.SAVED);
    const [lastSavedAt, setLastSavedAt] = useState(null);
    const [message, setMessage] = useState(null);
    const versionRef = useRef(initialVersion);
    const savedDocumentRef = useRef(document);
    const latestDocumentRef = useRef(document);
    const timerRef = useRef(null);
    const runningRef = useRef(null);
    const lastPreviewRef = useRef(0);
    const blockedRef = useRef(false);

    latestDocumentRef.current = document;

    // A newly loaded map (other id or reload) starts clean.
    useEffect(() => {
        versionRef.current = initialVersion;
        savedDocumentRef.current = latestDocumentRef.current;
        blockedRef.current = false;
        setStatus(SAVE_STATUS.SAVED);
    }, [mapId, initialVersion]);

    const savePreview = useCallback(async (force) => {
        const provider = previewProvider?.current;
        if (!provider || (!force && Date.now() - lastPreviewRef.current < PREVIEW_INTERVAL_MS)) return;
        lastPreviewRef.current = Date.now();
        try {
            const blob = await provider();
            if (blob) await saveMapPreview(mapId, blob);
        } catch {
            // The preview is a convenience of the list; a failure must not disturb the editor.
        }
    }, [mapId, previewProvider]);

    const saveNow = useCallback(async () => {
        if (runningRef.current) await runningRef.current;
        const documentToSave = latestDocumentRef.current;
        if (!enabled || blockedRef.current || documentToSave === savedDocumentRef.current) return;
        setStatus(SAVE_STATUS.SAVING);
        const run = (async () => {
            try {
                const result = await saveMapDocument(mapId, versionRef.current, documentToSave);
                versionRef.current = result.version;
                savedDocumentRef.current = documentToSave;
                setLastSavedAt(result.updatedAt);
                setMessage(null);
                setStatus(latestDocumentRef.current === documentToSave ? SAVE_STATUS.SAVED : SAVE_STATUS.PENDING);
                savePreview(false);
            } catch (err) {
                if (err.status === HTTP_CONFLICT) {
                    blockedRef.current = true;
                    setStatus(SAVE_STATUS.CONFLICT);
                } else {
                    setStatus(SAVE_STATUS.ERROR);
                    setMessage(err.message);
                    clearTimeout(timerRef.current);
                    timerRef.current = setTimeout(() => saveNow(), RETRY_DELAY_MS);
                }
            }
        })();
        runningRef.current = run;
        await run;
        runningRef.current = null;
    }, [enabled, mapId, savePreview]);

    useEffect(() => {
        if (!enabled || blockedRef.current || document === savedDocumentRef.current) return undefined;
        setStatus(SAVE_STATUS.PENDING);
        clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => saveNow(), SAVE_DELAY_MS);
        return () => clearTimeout(timerRef.current);
    }, [document, enabled, saveNow]);

    // Leaving the page or closing the tab with unsaved changes: the browser asks.
    useEffect(() => {
        const warn = (event) => {
            if (latestDocumentRef.current !== savedDocumentRef.current && enabled) event.preventDefault();
        };
        window.addEventListener('beforeunload', warn);
        return () => window.removeEventListener('beforeunload', warn);
    }, [enabled]);

    /** Saves at once (before publishing or leaving) and stores a fresh preview. Returns the current version. */
    const flush = useCallback(async () => {
        clearTimeout(timerRef.current);
        await saveNow();
        await savePreview(true);
        return versionRef.current;
    }, [saveNow, savePreview]);

    /** Conflict: keep the own document and overwrite the server (reads the current version first). */
    const overwrite = useCallback(async () => {
        const current = await getMap(mapId);
        versionRef.current = current.version;
        blockedRef.current = false;
        savedDocumentRef.current = null;
        await saveNow();
    }, [mapId, saveNow]);

    const isDirty = () => latestDocumentRef.current !== savedDocumentRef.current;

    return { status, lastSavedAt, message, flush, overwrite, isDirty, versionRef };
}
