import { useEffect, useMemo } from 'react';

import { useGalleryImages } from '@/slices/gallery/usecase/useGalleryImages.js';
import { useGalleryImageUrl } from '@/slices/gallery/usecase/useGalleryImageUrl.js';
import { usePlaceMapRender, useShopInteriorRender, useWorldMapRender } from '@/slices/maps/usecase/usePlaceMapRender.js';
import { interiorRenders } from '@/slices/maps/usecase/interiorRenderQueue.js';
import { DRAWN_FLOOR, DRAWN_FLOOR_ID, FRAME_IMAGE_SUBJECT, FRAME_KIND, markerScope } from '../adapter/mapFrames.js';
import { toLocationMapPath } from '../adapter/locationConverter.js';

const NO_FLOORS = [];

/**
 * Image and marker scope of a map frame. Place: the live map of the Map Maker, else the uploaded map (gallery), else
 * the old file in public/Maps. World: the live world map of the Map Maker (type WORLD), else the uploaded map. Shop: the live interior of the Map Maker as first floor
 * (DRAWN_FLOOR), then one gallery image per floor; frame.floorId chooses it (null: the first floor).
 * @returns {{ gallery: object, floors: Array, floorId: number|string|null, imagePath: string|null, hasUploadedImage: boolean, scope: object|null }}
 *   gallery: images of the frame (upload, status); hasUploadedImage: false also when only the old file is shown;
 *   scope: null while there is no image; on the drawn floor the live interior map holds the markers;
 *   drawnMapId: live Map Maker map of the place, of the world or of the drawn floor (also while its pictures are missing);
 *   drawnMapShown: the ground picture of that map is the image; drawnLayers: its other layer pictures (bottom first,
 *   with url); drawnGrid: grid settings of that map or null; renderPending: the drawn floor waits for its pictures
 */
export function useMapSource(frame) {
    const subject = FRAME_IMAGE_SUBJECT[frame?.kind ?? FRAME_KIND.PLACE];
    const gallery = useGalleryImages(subject, frame?.id ?? null);
    const isShop = frame?.kind === FRAME_KIND.SHOP;
    const isPlace = frame?.kind === FRAME_KIND.PLACE;
    const isWorld = frame?.kind === FRAME_KIND.WORLD;
    const placeMap = usePlaceMapRender(isPlace ? frame.id : null);
    const worldMap = useWorldMapRender(isWorld ? frame.id : null);
    const interior = useShopInteriorRender(isShop ? frame.id : null);
    const floors = useMemo(() => {
        if (!isShop) return NO_FLOORS;
        return interior.mapId != null ? [DRAWN_FLOOR, ...gallery.images] : gallery.images;
    }, [isShop, interior.mapId, gallery.images]);
    const chosen = isShop
        ? floors.find((floor) => floor.id === frame.floorId) ?? floors[0] ?? null
        : gallery.images[0] ?? null;
    const onDrawnFloor = chosen?.id === DRAWN_FLOOR_ID;
    const image = onDrawnFloor ? null : chosen;
    const uploadedUrl = useGalleryImageUrl(image?.id ?? null);
    const drawnMap = onDrawnFloor ? interior : isWorld ? worldMap : placeMap;
    const [ground, ...drawnLayers] = drawnMap.layers;
    const imagePath = ground?.url ?? uploadedUrl ?? (isPlace ? toLocationMapPath(frame.location) : null);
    const floorId = isShop ? chosen?.id ?? null : null;
    // Once the render queue has tried the map in this tab, it does not wait any more (no endless loop).
    const renderPending = onDrawnFloor && interior.loaded && ground == null && !interiorRenders.wasTried(interior.mapId);

    // The interior waits for its pictures: render it next (after the map in progress).
    useEffect(() => {
        if (renderPending) interiorRenders.prioritize(interior.mapId);
    }, [renderPending, interior.mapId]);

    return {
        gallery, floors, floorId, imagePath, hasUploadedImage: image != null,
        scope: imagePath ? markerScope(frame, floorId, onDrawnFloor ? interior.mapId : null) : null,
        drawnMapId: drawnMap.mapId, drawnMapShown: ground != null,
        drawnLayers: ground ? drawnLayers : NO_FLOORS, drawnGrid: ground ? drawnMap.grid : null, renderPending,
    };
}
