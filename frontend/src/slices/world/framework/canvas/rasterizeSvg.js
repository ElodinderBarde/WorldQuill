// An SVG symbol becomes a PNG in the browser: the server stores no SVG (an SVG can carry scripts).

const SYMBOL_SIZE = 256;
const PNG_TYPE = 'image/png';

function loadImage(url) {
    return new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error('Die SVG-Datei lässt sich nicht lesen.'));
        image.src = url;
    });
}

/** PNG of the SVG file, the longer side SYMBOL_SIZE pixels, centered on a transparent square. */
export async function rasterizeSvg(file) {
    const url = URL.createObjectURL(file);
    try {
        const image = await loadImage(url);
        // An SVG without width and height has no natural size: it fills the square.
        const width = image.naturalWidth || SYMBOL_SIZE;
        const height = image.naturalHeight || SYMBOL_SIZE;
        const scale = SYMBOL_SIZE / Math.max(width, height);
        const canvas = document.createElement('canvas');
        canvas.width = SYMBOL_SIZE;
        canvas.height = SYMBOL_SIZE;
        const drawnWidth = width * scale;
        const drawnHeight = height * scale;
        canvas.getContext('2d').drawImage(image, (SYMBOL_SIZE - drawnWidth) / 2, (SYMBOL_SIZE - drawnHeight) / 2, drawnWidth, drawnHeight);
        return await new Promise((resolve, reject) => canvas.toBlob(
            (blob) => (blob ? resolve(blob) : reject(new Error('PNG konnte nicht erzeugt werden.'))), PNG_TYPE));
    } finally {
        URL.revokeObjectURL(url);
    }
}

export const isSvgFile = (file) => file.type === 'image/svg+xml' || /\.svg$/i.test(file.name ?? '');
