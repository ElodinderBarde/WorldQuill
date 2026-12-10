// Browser side of the brush import: unzip, inflate, decode pictures, and turn tips into PNG files for the upload.

import { MAX_TIP_SIDE, maskFromRgba, tipToRgba, createTip } from '../usecase/brushes/brushTip.js';

async function inflate(bytes) {
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'));
    return new Uint8Array(await new Response(stream).arrayBuffer());
}

async function unzip(bytes) {
    // JSZip is needed only for Procreate files; it loads on first use.
    const { default: JSZip } = await import('jszip');
    const zip = await JSZip.loadAsync(bytes);
    const files = Object.values(zip.files).filter((file) => !file.dir);
    return Promise.all(files.map(async (file) => ({ path: file.name, bytes: await file.async('uint8array') })));
}

export const brushServices = { inflate, unzip };

/** Decodes a picture (PNG, WebP, JPEG) into a mask tip, scaled down to MAX_TIP_SIDE. */
export async function pictureToTip(picture) {
    const bitmap = await createImageBitmap(new Blob([picture.bytes]));
    const scale = Math.min(1, MAX_TIP_SIDE / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    context.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();
    const rgba = context.getImageData(0, 0, width, height).data;
    return createTip(picture.name, width, height, maskFromRgba(rgba, width, height));
}

function tipCanvas(tip) {
    const canvas = document.createElement('canvas');
    canvas.width = tip.width;
    canvas.height = tip.height;
    canvas.getContext('2d').putImageData(new ImageData(tipToRgba(tip), tip.width, tip.height), 0, 0);
    if (Math.max(tip.width, tip.height) <= MAX_TIP_SIDE) return canvas;
    const scale = MAX_TIP_SIDE / Math.max(tip.width, tip.height);
    const scaled = document.createElement('canvas');
    scaled.width = Math.max(1, Math.round(tip.width * scale));
    scaled.height = Math.max(1, Math.round(tip.height * scale));
    scaled.getContext('2d').drawImage(canvas, 0, 0, scaled.width, scaled.height);
    return scaled;
}

/** PNG of a tip (white, mask as alpha) for the upload. */
export const tipToPngBlob = (tip) => new Promise((resolve, reject) => {
    tipCanvas(tip).toBlob((blob) => (blob ? resolve(blob) : reject(new Error('PNG nicht erzeugt'))), 'image/png');
});

/** Data URL of a tip on a checkerboard-free dark background, for the import preview. */
export function tipPreviewUrl(tip) {
    const canvas = tipCanvas(tip);
    const preview = document.createElement('canvas');
    preview.width = canvas.width;
    preview.height = canvas.height;
    const context = preview.getContext('2d');
    context.drawImage(canvas, 0, 0);
    context.globalCompositeOperation = 'source-in';
    context.fillStyle = '#1b1b1b';
    context.fillRect(0, 0, preview.width, preview.height);
    return preview.toDataURL();
}
