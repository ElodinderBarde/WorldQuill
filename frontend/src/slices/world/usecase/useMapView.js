import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { INITIAL_VIEW, ZOOM_STEP, clampView, fitSize, focusView, panBy, zoomAround } from './mapGeometry.js';

/**
 * Zoom and pan of the map view. Ctrl + mouse wheel zooms around the pointer; the page itself neither scrolls
 * nor zooms (non-passive wheel listener). Without Ctrl the wheel scrolls the page as usual.
 *
 * @param {string} src image; a new image starts with the whole map
 */
export function useMapView(src) {
    const viewportRef = useRef(null);
    const [natural, setNatural] = useState(null);
    const [box, setBox] = useState({ width: 0, height: 0 });
    const [view, setView] = useState(INITIAL_VIEW);
    const fitted = useMemo(() => fitSize(natural, box), [natural, box]);
    // The wheel listener is registered once; it reads the current geometry from this ref.
    const geometry = useRef({ fitted, box });
    geometry.current = { fitted, box };

    useLayoutEffect(() => {
        const element = viewportRef.current;
        if (!element) return undefined;
        const observer = new ResizeObserver(([entry]) =>
            setBox({ width: entry.contentRect.width, height: entry.contentRect.height }));
        observer.observe(element);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        setView(INITIAL_VIEW);
        setNatural(null);
    }, [src]);

    useEffect(() => {
        setView((current) => clampView(current, fitted, box));
    }, [fitted, box]);

    useEffect(() => {
        const element = viewportRef.current;
        if (!element) return undefined;
        const onWheel = (event) => {
            if (!event.ctrlKey) return;
            event.preventDefault();
            const rect = element.getBoundingClientRect();
            const factor = event.deltaY < 0 ? ZOOM_STEP : 1 / ZOOM_STEP;
            const pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
            setView((current) => zoomAround(current, factor, pointer, geometry.current.fitted, geometry.current.box));
        };
        element.addEventListener('wheel', onWheel, { passive: false });
        return () => element.removeEventListener('wheel', onWheel);
    }, []);

    const zoomBy = useCallback((factor) => setView((current) =>
        zoomAround(current, factor, { x: box.width / 2, y: box.height / 2 }, fitted, box)), [box, fitted]);

    const pan = useCallback((startView, deltaX, deltaY) => setView(panBy(startView, deltaX, deltaY, fitted, box)), [box, fitted]);

    // Brings an element (bounds as shares of the image) into view; see focusView.
    const focusOn = useCallback((bounds) => setView((current) =>
        focusView(current, bounds, geometry.current.fitted, geometry.current.box)), []);

    const onImageLoad = useCallback((event) =>
        setNatural({ width: event.currentTarget.naturalWidth, height: event.currentTarget.naturalHeight }), []);

    // Position of the image in the box: centered, plus the shift of the user.
    const stageStyle = {
        left: (box.width - fitted.width) / 2 + view.offsetX,
        top: (box.height - fitted.height) / 2 + view.offsetY,
        width: fitted.width,
        height: fitted.height,
        transform: `scale(${view.zoom})`,
    };

    return {
        viewportRef,
        view,
        stageStyle,
        ready: fitted.width > 0,
        zoomIn: () => zoomBy(ZOOM_STEP),
        zoomOut: () => zoomBy(1 / ZOOM_STEP),
        reset: () => setView(INITIAL_VIEW),
        pan,
        focusOn,
        onImageLoad,
    };
}
