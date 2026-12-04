// Rules of an image upload that the browser checks before it sends the file.

const BYTES_PER_MEGABYTE = 1024 * 1024;
const MAX_IMAGE_MEGABYTES = 10;
// Same limit as GalleryImageController.MAX_IMAGE_BYTES. Checked here because a proxy (nginx, Vite) breaks the
// connection of a too large upload, and the browser then only reports a network error.
export const MAX_IMAGE_BYTES = MAX_IMAGE_MEGABYTES * BYTES_PER_MEGABYTE;

/** Files of the choice that the server would refuse. */
export const tooLargeFiles = (files) => files.filter((file) => file.size > MAX_IMAGE_BYTES);

/** Message for refused files, with name and size; '' if none. */
export function tooLargeMessage(files) {
    if (files.length === 0) return '';
    const names = files.map((file) => `${file.name} (${(file.size / BYTES_PER_MEGABYTE).toFixed(1)} MB)`).join(', ');
    return `Zu gross, höchstens ${MAX_IMAGE_MEGABYTES} MB pro Bild: ${names}`;
}
