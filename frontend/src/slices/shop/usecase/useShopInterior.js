import { useEffect, useState } from 'react';

import { getShopInterior } from '@/slices/maps/framework/api/mapGateway.js';
import { interiorRenders } from '@/slices/maps/usecase/interiorRenderQueue.js';

const NO_INTERIOR = { mapId: null, rendered: false, loaded: false };

/**
 * Live Map Maker interior of the shop, without its pictures (floor list). A map without pictures moves to the front
 * of the render queue; once it is rendered the state loads again.
 * @returns {{ mapId: number|null, rendered: boolean, loaded: boolean }}
 */
export function useShopInterior(shopId) {
    const [interior, setInterior] = useState(NO_INTERIOR);
    const [revision, setRevision] = useState(0);
    const waitingMapId = interior.mapId != null && !interior.rendered ? interior.mapId : null;

    useEffect(() => {
        let active = true;
        setInterior(NO_INTERIOR);
        if (shopId == null) return undefined;
        getShopInterior(shopId)
            .then((map) => {
                if (active) setInterior(map ? { mapId: map.id, rendered: map.layers.length > 0, loaded: true } : { ...NO_INTERIOR, loaded: true });
            })
            .catch(() => {
                // Without the answer the list shows the uploaded floors only.
                if (active) setInterior({ ...NO_INTERIOR, loaded: true });
            });
        return () => { active = false; };
    }, [shopId, revision]);

    useEffect(() => {
        if (waitingMapId == null) return undefined;
        interiorRenders.prioritize(waitingMapId);
        return interiorRenders.subscribe(({ finishedId }) => {
            if (finishedId === waitingMapId) setRevision((current) => current + 1);
        });
    }, [waitingMapId]);

    return interior;
}
