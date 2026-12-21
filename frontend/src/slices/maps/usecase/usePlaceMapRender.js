import { useEffect, useState } from 'react';

import { getLiveMapOfPlace, getLiveMapOfWorld, getRenderedLayer, getShopInterior } from '../framework/api/mapGateway.js';
import { interiorRenders } from './interiorRenderQueue.js';

const NO_RENDER = { mapId: null, layers: [], grid: null, loaded: false };

/** Loads the pictures of all layers; returns them with object URLs, bottom first. */
async function loadLayers(liveMap) {
    const blobs = await Promise.all(liveMap.layers.map((layer) => getRenderedLayer(liveMap.id, layer.key)));
    return liveMap.layers.map((layer, index) => ({ ...layer, url: URL.createObjectURL(blobs[index]) }));
}

/**
 * Layer pictures of a live Map Maker map, loaded with fetchLiveMap(key) (place map, shop interior).
 * A map without pictures waits in the render queue: once the queue has rendered it, the pictures load again.
 * @returns {{ mapId: number|null, layers: Array, grid: object|null, loaded: boolean }}
 *   mapId: the live map (also without pictures); layers: [{ key, name, kind, level, hiddenByDefault, url }], bottom
 *   first, the first one is the ground; grid: { shape, cellM, color, opacity, widthM, heightM } or null;
 *   loaded: the question to the server is answered
 */
function useLiveMapRender(fetchLiveMap, key) {
    const [render, setRender] = useState(NO_RENDER);
    const [revision, setRevision] = useState(0);
    const waitingMapId = render.loaded && render.mapId != null && render.layers.length === 0 ? render.mapId : null;

    useEffect(() => {
        if (waitingMapId == null) return undefined;
        return interiorRenders.subscribe(({ finishedId }) => {
            if (finishedId === waitingMapId) setRevision((current) => current + 1);
        });
    }, [waitingMapId]);

    useEffect(() => {
        setRender(NO_RENDER);
        if (key == null) {
            setRender({ ...NO_RENDER, loaded: true });
            return undefined;
        }
        let active = true;
        let urls = [];
        const load = async () => {
            const liveMap = await fetchLiveMap(key);
            if (!liveMap) return { ...NO_RENDER, loaded: true };
            const layers = liveMap.layers.length > 0 ? await loadLayers(liveMap) : [];
            const grid = liveMap.grid ? { ...liveMap.grid, widthM: liveMap.widthM, heightM: liveMap.heightM } : null;
            return { mapId: liveMap.id, layers, grid, loaded: true };
        };
        load()
            .then((loaded) => {
                urls = loaded.layers.map((layer) => layer.url);
                if (active) setRender(loaded);
                else urls.forEach((url) => URL.revokeObjectURL(url));
            })
            .catch((err) => {
                // Without the pictures the place map falls back to the uploaded map.
                console.error('Kartenbilder konnten nicht geladen werden:', err);
                if (active) setRender({ ...NO_RENDER, loaded: true });
            });
        return () => {
            active = false;
            urls.forEach((url) => URL.revokeObjectURL(url));
        };
    }, [fetchLiveMap, key, revision]);

    return render;
}

/** Layer pictures of the live Map Maker map of a place (for the place map of the world slice). */
export const usePlaceMapRender = (placeId) => useLiveMapRender(getLiveMapOfPlace, placeId);

/** Layer pictures of the live world map (type WORLD) of a world (world map of the world slice). */
export const useWorldMapRender = (worldId) => useLiveMapRender(getLiveMapOfWorld, worldId);

/** Layer pictures of the live interior of a shop (first floor of the shop interior). */
export const useShopInteriorRender = (shopId) => useLiveMapRender(getShopInterior, shopId);
