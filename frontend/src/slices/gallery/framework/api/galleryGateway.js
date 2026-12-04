import { apiClient } from '@/core/framework/http/apiClient.js';

const GALLERY_PATH = '/api/gallery-images';

/** What an image shows (backend ImageSubject). */
export const IMAGE_SUBJECT = {
    MONSTER: 'MONSTER',
    SHOP_INTERIOR: 'SHOP_INTERIOR',
    CLAN_CREST: 'CLAN_CREST',
    LOCATION_MAP: 'LOCATION_MAP',
    WORLD_MAP: 'WORLD_MAP',
};

/** [{ id, subject, subjectId, caption, createdAt }], oldest first. Without subjectId: all of the subject. */
export const getGalleryImages = (subject, subjectId) =>
    apiClient.get(GALLERY_PATH, { query: subjectId == null ? { subject } : { subject, subjectId } });

/** onProgress({ phase, fraction }): see apiClient.upload. */
export const uploadGalleryImage = (subject, subjectId, file, caption, onProgress) => {
    const form = new FormData();
    form.append('subject', subject);
    form.append('subjectId', String(subjectId));
    form.append('file', file);
    if (caption) form.append('caption', caption);
    return apiClient.upload(GALLERY_PATH, form, { onProgress });
};

/** The content needs the login token, so an <img> cannot load it directly: the caller makes an object URL. */
export const getGalleryImageContent = (imageId) => apiClient.get(`${GALLERY_PATH}/${imageId}/content`, { responseType: 'blob' });

export const deleteGalleryImage = (imageId) => apiClient.delete(`${GALLERY_PATH}/${imageId}`);
