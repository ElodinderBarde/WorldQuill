import { useCallback, useEffect, useState } from 'react';
import {
    deleteGalleryImage, getGalleryImages, renameGalleryImage, reorderGalleryImages, uploadGalleryImage,
} from '../framework/api/galleryGateway.js';
import { tooLargeFiles, tooLargeMessage } from './galleryUploadRules.js';
import { movedImageIds } from './galleryOrder.js';

const NO_IMAGES = [];
const IDLE = { busy: false, error: '' };

/** Images of one entity: load, upload (several files at once), order, rename, delete. subjectId null: nothing to show. */
export function useGalleryImages(subject, subjectId) {
    const [images, setImages] = useState(NO_IMAGES);
    // false until the first answer: "no image" is not known yet.
    const [loaded, setLoaded] = useState(false);
    const [status, setStatus] = useState(IDLE);
    // Upload in progress: { current, total, phase, fraction }; null otherwise.
    const [progress, setProgress] = useState(null);

    const load = useCallback(async () => {
        if (subjectId == null) {
            setImages(NO_IMAGES);
            return;
        }
        setImages(await getGalleryImages(subject, subjectId));
        setLoaded(true);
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

    /** question: text of the confirmation, for example when more than the image is lost. */
    const remove = useCallback((image, question = 'Bild löschen?') => {
        if (!window.confirm(question)) return undefined;
        return run(() => deleteGalleryImage(image.id));
    }, [run]);

    /** offset: MOVE.UP or MOVE.DOWN (galleryOrder.js); the first and the last image do not move further. */
    const move = useCallback((image, offset) => {
        const imageIds = movedImageIds(images, image.id, offset);
        if (!imageIds) return undefined;
        return run(() => reorderGalleryImages(subject, subjectId, imageIds));
    }, [images, run, subject, subjectId]);

    const rename = useCallback((image, caption) => run(() => renameGalleryImage(image.id, caption)), [run]);

    return { images, loaded, status, progress, upload, move, rename, remove, reload: load };
}
