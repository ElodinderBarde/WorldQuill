import { useCallback, useEffect, useState } from 'react';
import { deleteGalleryImage, getGalleryImages, uploadGalleryImage } from '../framework/api/galleryGateway.js';

const NO_IMAGES = [];
const IDLE = { busy: false, error: '' };

/** Images of one entity: load, upload (several files at once), delete. subjectId null: nothing to show. */
export function useGalleryImages(subject, subjectId) {
    const [images, setImages] = useState(NO_IMAGES);
    const [status, setStatus] = useState(IDLE);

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

    const upload = useCallback((files, caption) => run(async () => {
        for (const file of files) {
            // One after the other: a single subject (crest, map) keeps only the last upload anyway.
            await uploadGalleryImage(subject, subjectId, file, caption);
        }
    }), [run, subject, subjectId]);

    const remove = useCallback((image) => {
        if (!window.confirm('Bild löschen?')) return undefined;
        return run(() => deleteGalleryImage(image.id));
    }, [run]);

    return { images, status, upload, remove, reload: load };
}
