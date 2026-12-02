import { useEffect, useState } from 'react';
import { getGalleryImageContent } from '../framework/api/galleryGateway.js';

/** Object URL of a gallery image; null while it loads or when it is missing. */
export function useGalleryImageUrl(imageId) {
    const [url, setUrl] = useState(null);

    useEffect(() => {
        setUrl(null);
        if (imageId == null) return undefined;
        let active = true;
        let objectUrl = null;
        getGalleryImageContent(imageId)
            .then((blob) => {
                if (!active) return;
                objectUrl = URL.createObjectURL(blob);
                setUrl(objectUrl);
            })
            .catch((err) => console.error('Bild konnte nicht geladen werden:', err));
        return () => {
            active = false;
            if (objectUrl) URL.revokeObjectURL(objectUrl);
        };
    }, [imageId]);

    return url;
}
