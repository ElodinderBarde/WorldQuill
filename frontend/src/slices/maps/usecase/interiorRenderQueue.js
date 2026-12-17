// Queue of live maps that still need their layer pictures (generated interiors published in a batch). The pictures
// come from a hidden editor in the browser (ui/render/InteriorRenderHost.jsx), one map at a time.
// A shop that opens its interior moves that map to the front: the current map finishes first.

/**
 * @returns {{ enqueue, prioritize, start, finish, has, state, subscribe }}
 *   enqueue(mapIds): adds at the end (each map once); prioritize(mapId): to the front (adds it when missing);
 *   start(): the first waiting map becomes the current one (null when busy or empty); finish(mapId): the current map
 *   is done, listeners get it as finishedId; has(mapId): waiting or current; state(): { current, waiting }
 */
export function createRenderQueue() {
    let current = null;
    let waiting = [];
    const listeners = new Set();
    const notify = (finishedId = null) => listeners.forEach((listener) => listener({ current, waiting, finishedId }));

    const enqueue = (mapIds) => {
        const fresh = mapIds.filter((id, index) => id !== current && !waiting.includes(id) && mapIds.indexOf(id) === index);
        if (fresh.length === 0) return;
        waiting = [...waiting, ...fresh];
        notify();
    };

    const prioritize = (mapId) => {
        if (mapId === current || waiting[0] === mapId) return;
        waiting = [mapId, ...waiting.filter((id) => id !== mapId)];
        notify();
    };

    const start = () => {
        if (current !== null || waiting.length === 0) return null;
        [current] = waiting;
        waiting = waiting.slice(1);
        notify();
        return current;
    };

    const finish = (mapId) => {
        if (mapId !== current) return;
        current = null;
        notify(mapId);
    };

    const subscribe = (listener) => {
        listeners.add(listener);
        return () => listeners.delete(listener);
    };

    return {
        enqueue, prioritize, start, finish, subscribe,
        has: (mapId) => mapId === current || waiting.includes(mapId),
        state: () => ({ current, waiting }),
    };
}

/** The queue of this browser tab: publishing fills it, the render host works it off, the shop moves its map forward. */
export const interiorRenders = createRenderQueue();
