/** Step of a move in the list: one place up (towards the first image) or down. */
export const MOVE = { UP: -1, DOWN: 1 };

/**
 * Ids of the images after moving one image by offset places; null if the image is unknown or would leave the list.
 * @param {Array<{ id: number }>} images in the current order
 */
export function movedImageIds(images, imageId, offset) {
    const from = images.findIndex((image) => image.id === imageId);
    const to = from + offset;
    if (from < 0 || to < 0 || to >= images.length) return null;
    const ids = images.map((image) => image.id);
    ids.splice(from, 1);
    ids.splice(to, 0, imageId);
    return ids;
}
