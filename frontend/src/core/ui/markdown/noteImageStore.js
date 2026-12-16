import { apiClient } from '@/core/framework/http/apiClient.js';

const IMAGES_PATH = '/api/note-images';

// Object URLs per image name: a text renders on every key stroke, the image loads only once.
const urlByName = new Map();

/** [{ id, fileName, createdAt }], newest first. */
export const listNoteImages = () => apiClient.get(IMAGES_PATH);

/** Uploads one image file; the answer carries the final name (a taken name gets a number). */
export function uploadNoteImage(file) {
    const form = new FormData();
    form.append('file', file);
    return apiClient.post(IMAGES_PATH, form);
}

/** Object URL of the image; the promise fails when the image is missing. */
export function noteImageUrl(name) {
    if (!urlByName.has(name)) {
        const url = apiClient.get(`${IMAGES_PATH}/content`, { query: { name }, responseType: 'blob' })
            .then((blob) => URL.createObjectURL(blob));
        // A failed load is not kept: a later upload with this name must show.
        url.catch(() => urlByName.delete(name));
        urlByName.set(name, url);
    }
    return urlByName.get(name);
}

function forget(name) {
    const url = urlByName.get(name);
    urlByName.delete(name);
    url?.then((objectUrl) => URL.revokeObjectURL(objectUrl)).catch(() => {});
}

export async function deleteNoteImage(image) {
    await apiClient.delete(`${IMAGES_PATH}/${image.id}`);
    forget(image.fileName);
}

/** Images that no text embeds (preview of the clean-up). */
export const listUnusedNoteImages = () => apiClient.get(`${IMAGES_PATH}/unused`);

/** Deletes the unused images; unused: the list of the preview (their cached URLs are freed). Answer: { deleted }. */
export async function deleteUnusedNoteImages(unused) {
    const result = await apiClient.delete(`${IMAGES_PATH}/unused`);
    unused.forEach((image) => forget(image.fileName));
    return result;
}

/** Only image files of a drop or a paste. */
export const imageFilesOf = (fileList) => Array.from(fileList ?? []).filter((file) => file.type.startsWith('image/'));
