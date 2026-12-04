import { UPLOAD_PHASE } from '@/core/framework/http/apiClient.js';

const PERCENT = 100;

/**
 * Text of the progress bar. progress: { current, total, phase, fraction, label }; "Bild 2 von 3" only with several
 * files; label: what is uploaded (default "Bild", for example "PDF").
 * While the bytes go out the text shows the percentage; after that the server stores the file (no percentage known).
 */
export function uploadProgressText({ current, total, phase, fraction, label = 'Bild' }) {
    const image = total > 1 ? `${label} ${current} von ${total}` : label;
    if (phase === UPLOAD_PHASE.PROCESSING) return `${image} wird gespeichert …`;
    if (fraction == null) return `${image} wird hochgeladen …`;
    return `${image} wird hochgeladen: ${Math.round(fraction * PERCENT)} %`;
}
