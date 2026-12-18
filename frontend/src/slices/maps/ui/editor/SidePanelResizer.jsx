import { useRef } from 'react';

import { draggedSidePanelWidth, keyedSidePanelWidth, SIDE_PANEL_WIDTH } from '../../usecase/sidePanelWidth.js';

/**
 * Handle on the right edge of the left side panel: dragging changes its width, the arrow keys change it in steps,
 * a double click (or Home) sets the default again. onWidth gets the new width in pixels.
 */
export default function SidePanelResizer({ width, onWidth }) {
    const drag = useRef(null);

    const start = (event) => {
        if (event.button !== 0) return;
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = { startWidth: width, startX: event.clientX };
    };
    const move = (event) => {
        if (drag.current) onWidth(draggedSidePanelWidth(drag.current.startWidth, drag.current.startX, event.clientX));
    };
    const end = () => {
        drag.current = null;
    };
    const key = (event) => {
        const next = keyedSidePanelWidth(width, event.key);
        if (next == null) return;
        // The arrow keys of the editor move the selected elements; here they belong to the handle.
        event.preventDefault();
        event.stopPropagation();
        onWidth(next);
    };

    return (
        <div
            role="separator"
            aria-orientation="vertical"
            aria-label="Breite der Seitenleiste"
            aria-valuenow={width}
            aria-valuemin={SIDE_PANEL_WIDTH.MIN}
            aria-valuemax={SIDE_PANEL_WIDTH.MAX}
            tabIndex={0}
            className="mm-editor__resizer"
            title="Ziehen ändert die Breite, Doppelklick setzt sie zurück"
            onPointerDown={start}
            onPointerMove={move}
            onPointerUp={end}
            onPointerCancel={end}
            onDoubleClick={() => onWidth(SIDE_PANEL_WIDTH.DEFAULT)}
            onKeyDown={key}
        />
    );
}
