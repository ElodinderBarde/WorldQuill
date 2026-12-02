// Pure rules for "Bild an Chat senden": which picture may go into the chat.

/** The backend accepts these formats only (ImageType). */
const FILE_EXTENSION_BY_TYPE = {
    'image/png': 'png',
    'image/jpeg': 'jpg',
    'image/webp': 'webp',
};

const SHARED_FILE_NAME = 'bild';

export function isShareableImageType(mimeType) {
    return Object.hasOwn(FILE_EXTENSION_BY_TYPE, mimeType);
}

/** File for the upload; the backend reads the format from the file name. */
export function toShareFile(blob) {
    if (!isShareableImageType(blob.type)) {
        throw new Error('Nur PNG, JPEG oder WebP können in den Chat gesendet werden.');
    }
    return new File([blob], `${SHARED_FILE_NAME}.${FILE_EXTENSION_BY_TYPE[blob.type]}`, { type: blob.type });
}

/** The image under the right click, or null. Shift + right click keeps the menu of the browser. */
export function shareableImageOf(event) {
    if (event.defaultPrevented || event.shiftKey) return null;
    const image = event.target instanceof HTMLImageElement ? event.target : null;
    return image?.currentSrc || image?.src || null;
}

/** Toggles a recipient; an empty selection means "to all". */
export function toggleRecipient(recipientIds, participantId) {
    return recipientIds.includes(participantId)
        ? recipientIds.filter((id) => id !== participantId)
        : [...recipientIds, participantId];
}
