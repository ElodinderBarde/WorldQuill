import { lazy, Suspense, useCallback, useEffect, useState } from 'react';

import { interiorRenders } from '../../usecase/interiorRenderQueue.js';

// Loaded only while maps wait: the editor (Konva) stays out of the bundle of every other page.
const HiddenMapRender = lazy(() => import('./HiddenMapRender.jsx'));

/** Works off the render queue of this tab, one map at a time, also while the user moves to other pages. */
export default function InteriorRenderHost() {
    const [current, setCurrent] = useState(() => interiorRenders.state().current);

    useEffect(() => interiorRenders.subscribe(() => {
        interiorRenders.start();
        setCurrent(interiorRenders.state().current);
    }), []);

    useEffect(() => {
        interiorRenders.start();
        setCurrent(interiorRenders.state().current);
    }, []);

    const finish = useCallback(() => interiorRenders.finish(current), [current]);

    if (current == null) return null;
    return (
        <Suspense fallback={null}>
            <HiddenMapRender key={current} mapId={current} onDone={finish} />
        </Suspense>
    );
}
