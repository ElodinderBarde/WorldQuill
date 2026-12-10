import { useCallback, useEffect, useState } from 'react';

import { assetImage } from '../../../framework/canvas/assetImages.js';

const keyOf = (asset) => `${asset.id}@${asset.revision}`;
// Marker of a picture that failed to load: the canvas shows a placeholder, the picture counts as settled.
const FAILED = null;

/**
 * Loads the pictures of the given assets (once per revision).
 * @returns {{ imageOf: Function, settled: Function }} imageOf(asset) -> HTMLImageElement or null;
 *   settled(asset): the picture is loaded or failed (the map renders its pictures only when all are settled)
 */
export function useAssetImages(assets) {
    const [images, setImages] = useState(() => new Map());

    useEffect(() => {
        let cancelled = false;
        const store = (key, image) => {
            if (!cancelled) setImages((current) => (current.has(key) ? current : new Map(current).set(key, image)));
        };
        assets.filter((asset) => !images.has(keyOf(asset))).forEach((asset) => {
            const key = keyOf(asset);
            // A missing picture shows as placeholder; the library reports load errors.
            assetImage(asset).then((image) => store(key, image)).catch(() => store(key, FAILED));
        });
        return () => {
            cancelled = true;
        };
    }, [assets, images]);

    const imageOf = useCallback((asset) => (asset ? images.get(keyOf(asset)) ?? null : null), [images]);
    const settled = useCallback((asset) => images.has(keyOf(asset)), [images]);
    return { imageOf, settled };
}
