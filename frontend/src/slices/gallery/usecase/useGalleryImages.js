import { useCallback, useEffect, useState } from 'react';
import { deleteGalleryImage, getGalleryImages, uploadGalleryImage } from '../framework/api/galleryGateway.js';
import { tooLargeFiles, tooLargeMessage } from './galleryUploadRules.js';

const NO_IMAGES = [];
const IDLE = { busy: false, error: '' };

/** Images of one entity: load, upload (several files at once), delete. subjectId null: nothing to show. */
export function useGalleryImages(subject, subjectId) {
    const [images, setImages] = useState(NO_IMAGES);
    const [status, setStatus] = useState(IDLE);
    // Upload in progress: { current, total, phase, fraction }; null otherwise.
    const [progress, setProgress] = useState(null);

    const load = useCallback(async () => {
        if (subjectId == null) {
            setImages(NO_IMAGES);
            return;
        }
        setImages(await getGalleryImages(subject, subjectId));
    }, [subject, subjectId]);

    const run = useCallback(async (action) => {
        setStatus({ busy: true, error: '' });
        try {
            await action();
            await load();
            setStatus(IDLE);
        } catch (err) {
            console.error(err);
            setStatus({ busy: false, error: err?.message || 'Unbekannter Fehler' });
        }
    }, [load]);

    useEffect(() => {
        load().catch((err) => setStatus({ busy: false, error: err?.message || 'Bilder konnten nicht geladen werden' }));
    }, [load]);

    /** Too large files are not sent; the others are uploaded, and the message names the refused ones. */
    const upload = useCallback(async (files, caption) => {
        const refused = tooLargeFiles(files);
        const accepted = files.filter((file) => !refused.includes(file));
        try {
            if (accepted.length > 0) {
                await run(async () => {
                    for (const [index, file] of accepted.entries()) {
                        // One after the other: a single subject (crest, map) keeps only the last upload anyway.
                        await uploadGalleryImage(subject, subjectId, file, caption,
                            (state) => setProgress({ current: index + 1, total: accepted.length, ...state }));
                    }
                });
            }
        } finally {
            setProgress(null);
        }
        if (refused.length === 0) return;
        // After an upload the message keeps a possible error of the upload in front of the refused files.
        const earlierError = (current) => (accepted.length > 0 ? current.error : '');
        setStatus((current) => ({ busy: false, error: [earlierError(current), tooLargeMessage(refused)].filter(Boolean).join(' ') }));
    }, [run, subject, subjectId]);

    const remove = useCallback((image) => {
        if (!window.confirm('Bild löschen?')) return undefined;
        return run(() => deleteGalleryImage(image.id));
    }, [run]);

    return { images, status, progress, upload, remove, reload: load };
}
