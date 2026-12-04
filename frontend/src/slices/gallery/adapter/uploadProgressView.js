import { UPLOAD_PHASE } from '@/core/framework/http/apiClient.js';

const PERCENT = 100;

/**
 * Text of the progress bar. progress: { current, total, phase, fraction }; "Bild 2 von 3" only with several files.
 * While the bytes go out the text shows the percentage; after that the server stores the image (no percentage known).
 */
export function uploadProgressText({ current, total, phase, fraction }) {
    const image = total > 1 ? `Bild ${current} von ${total}` : 'Bild';
    if (phase === UPLOAD_PHASE.PROCESSING) return `${image} wird gespeichert …`;
    if (fraction == null) return `${image} wird hochgeladen …`;
    return `${image} wird hochgeladen: ${Math.round(fraction * PERCENT)} %`;
}
