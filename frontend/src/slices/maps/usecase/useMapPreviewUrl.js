import { useEffect, useState } from 'react';

import { getMapPreview } from '../framework/api/mapGateway.js';

/** Object URL of the preview picture of a map; null while loading or without preview. version: reload trigger. */
export function useMapPreviewUrl(mapId, hasPreview, version) {
    const [url, setUrl] = useState(null);
    useEffect(() => {
        if (!hasPreview) {
            setUrl(null);
            return undefined;
        }
        let objectUrl = null;
        let cancelled = false;
        getMapPreview(mapId)
            .then((blob) => {
                if (cancelled) return;
                objectUrl = URL.createObjectURL(blob);
                setUrl(objectUrl);
            })
            .catch(() => setUrl(null));
        return () => {
            cancelled = true;
            if (objectUrl) URL.revokeObjectURL(objectUrl);
        };
    }, [mapId, hasPreview, version]);
    return url;
}
