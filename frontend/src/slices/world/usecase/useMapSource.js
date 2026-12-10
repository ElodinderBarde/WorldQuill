import { useGalleryImages } from '@/slices/gallery/usecase/useGalleryImages.js';
import { useGalleryImageUrl } from '@/slices/gallery/usecase/useGalleryImageUrl.js';
import { usePlaceMapRender } from '@/slices/maps/usecase/usePlaceMapRender.js';
import { FRAME_IMAGE_SUBJECT, FRAME_KIND, markerScope } from '../adapter/mapFrames.js';
import { toLocationMapPath } from '../adapter/locationConverter.js';

const NO_FLOORS = [];

/**
 * Image and marker scope of a map frame. Place: the live map of the Map Maker, else the uploaded map (gallery), else
 * the old file in public/Maps. World: the uploaded map. Shop: one gallery image per floor; frame.floorId chooses it (null: the first floor).
 * @returns {{ gallery: object, floors: Array, floorId: number|null, imagePath: string|null, hasUploadedImage: boolean, scope: object|null }}
 *   gallery: images of the frame (upload, status); hasUploadedImage: false also when only the old file is shown;
 *   scope: null while there is no image; drawnMapId: live Map Maker map of the place (also while its pictures are
 *   missing); drawnMapShown: the ground picture of that map is the image; drawnLayers: its other layer pictures
 *   (bottom first, with url); drawnGrid: grid settings of that map or null
 */
export function useMapSource(frame) {
    const subject = FRAME_IMAGE_SUBJECT[frame?.kind ?? FRAME_KIND.PLACE];
    const gallery = useGalleryImages(subject, frame?.id ?? null);
    const isShop = frame?.kind === FRAME_KIND.SHOP;
    const floors = isShop ? gallery.images : NO_FLOORS;
    const image = isShop
        ? floors.find((floor) => floor.id === frame.floorId) ?? floors[0] ?? null
        : gallery.images[0] ?? null;
    const uploadedUrl = useGalleryImageUrl(image?.id ?? null);
    const isPlace = frame?.kind === FRAME_KIND.PLACE;
    const drawnMap = usePlaceMapRender(isPlace ? frame.id : null);
    const [ground, ...drawnLayers] = drawnMap.layers;
    const imagePath = ground?.url ?? uploadedUrl ?? (isPlace ? toLocationMapPath(frame.location) : null);
    const floorId = isShop ? image?.id ?? null : null;
    return {
        gallery, floors, floorId, imagePath, hasUploadedImage: image != null, scope: imagePath ? markerScope(frame, floorId) : null,
        drawnMapId: drawnMap.mapId, drawnMapShown: ground != null,
        drawnLayers: ground ? drawnLayers : NO_FLOORS, drawnGrid: ground ? drawnMap.grid : null,
    };
}
