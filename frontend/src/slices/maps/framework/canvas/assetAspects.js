import { assetImage } from './assetImages.js';

/** Aspects of stamps (picture width / height) by asset id, so generated furniture keeps its form. Failed pictures are left out. */
export async function loadAspects(assets) {
    const results = await Promise.allSettled(assets.map((asset) => assetImage(asset)));
    const aspects = new Map();
    results.forEach((result, index) => {
        if (result.status !== 'fulfilled') return;
        const width = result.value.naturalWidth || result.value.width;
        const height = result.value.naturalHeight || result.value.height;
        if (width > 0 && height > 0) aspects.set(assets[index].id, width / height);
    });
    return aspects;
}
