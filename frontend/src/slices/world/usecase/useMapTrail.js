import { useState } from 'react';

const NO_TRAIL = [];

/**
 * Maps opened from a start map (double click on a marker); "Zurück" closes the last one.
 * rootKey: identity of the start map; another start map begins again with an empty trail.
 * @returns {{ frame: object|null, nested: boolean, open: (frame) => void, back: () => void, selectFloor: (floorId) => void }}
 *   frame: the shown map; nested: a map behind the start map is shown
 */
export function useMapTrail(rootKey, rootFrame) {
    // rootFloorId: floor chosen on the start map (shop interior); undefined: the floor of rootFrame.
    const [navigation, setNavigation] = useState({ rootKey, trail: NO_TRAIL, rootFloorId: undefined });
    const current = navigation.rootKey === rootKey ? navigation : { rootKey, trail: NO_TRAIL, rootFloorId: undefined };
    const root = rootFrame && current.rootFloorId !== undefined ? { ...rootFrame, floorId: current.rootFloorId } : rootFrame;
    const { trail } = current;

    const open = (next) => setNavigation({ ...current, trail: [...trail, next] });
    const back = () => setNavigation({ ...current, trail: trail.slice(0, -1) });
    const selectFloor = (floorId) => setNavigation(trail.length === 0
        ? { ...current, rootFloorId: floorId }
        : { ...current, trail: trail.map((entry, index) => (index === trail.length - 1 ? { ...entry, floorId } : entry)) });

    return { frame: trail.at(-1) ?? root, nested: trail.length > 0, open, back, selectFloor };
}
