import { useState } from 'react';
import { clampToGraph, movedFar } from '../usecase/graphLayout.js';

/**
 * Dragging a node of an SVG graph with mouse, pen or finger (pointer events with capture).
 * A press without movement counts as a click and calls onSelect; a drag calls onDrop with the new point.
 * @returns {{ dragged: { id, x, y } | null, nodeHandlers: (node) => object }}
 */
export function useNodeDrag(svgRef, onDrop, onSelect) {
    const [drag, setDrag] = useState(null);

    // Screen coordinates -> coordinates of the viewBox, so the node follows the pointer at any size.
    const graphPoint = (event) => {
        const matrix = svgRef.current?.getScreenCTM();
        if (!matrix) return null;
        const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
        return { x: point.x, y: point.y };
    };

    const start = (event, node) => {
        const pointer = event.button === 0 ? graphPoint(event) : null;
        if (!pointer) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        setDrag({ node, offset: { x: node.x - pointer.x, y: node.y - pointer.y }, point: { x: node.x, y: node.y }, moved: false });
    };

    const move = (event) => {
        const pointer = drag ? graphPoint(event) : null;
        if (!pointer) return;
        const point = clampToGraph({ x: pointer.x + drag.offset.x, y: pointer.y + drag.offset.y });
        setDrag({ ...drag, point, moved: drag.moved || movedFar(drag.node, point) });
    };

    const end = () => {
        if (!drag) return;
        setDrag(null);
        if (drag.moved) onDrop(drag.node, drag.point);
        else onSelect?.(drag.node);
    };

    return {
        dragged: drag ? { id: drag.node.id, ...drag.point } : null,
        nodeHandlers: (node) => ({
            onPointerDown: (event) => start(event, node),
            onPointerMove: move,
            onPointerUp: end,
            onPointerCancel: () => setDrag(null),
        }),
    };
}
