import { useRef, useState } from 'react';
import { MIN_ZOOM, toShare } from '../usecase/mapGeometry.js';
import { useMapView } from '../usecase/useMapView.js';
import { FLAG_KIND, flagIcon, flagKind, flagLabel, linkText, noteExcerpt } from '../adapter/mapMarkerView.js';
import './MapView.css';

// A click that moves the mouse less than this is a click, not a pan or a drag.
const CLICK_TOLERANCE_PX = 4;
// Width of the preview card; near the right edge it opens to the left of the marker.
const PREVIEW_WIDTH_PX = 260;
const PREVIEW_GAP_PX = 14;

function MarkerIcon({ flag }) {
    const icon = flagIcon(flag);
    if (!icon) return <span className="map-pin__dot" />;
    return <img src={icon} alt="" draggable={false} className={flagKind(flag) === FLAG_KIND.BUILDING ? 'map-pin__building' : undefined} />;
}

/**
 * Marker: the centre of the icon lies exactly on the position, the name hangs below it outside the layout.
 * So neither the zoom nor a shown or hidden name moves the icon away from its place on the map.
 */
function MarkerPin({ marker, position, zoom, selected, movable, stageRef, onSelect, onDrag, onDrop, onHover }) {
    const drag = useRef(null);
    // The browser sends a click after a drag; it must not select the marker again (that ends the editing).
    const justDragged = useRef(false);

    const pointerDown = (event) => {
        event.stopPropagation();
        if (!movable) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = { x: event.clientX, y: event.clientY, moved: false };
    };
    const pointerMove = (event) => {
        if (!drag.current) return;
        if (Math.hypot(event.clientX - drag.current.x, event.clientY - drag.current.y) > CLICK_TOLERANCE_PX) {
            drag.current.moved = true;
            onHover(null);
        }
        if (drag.current.moved) onDrag(marker, toShare(event.clientX, event.clientY, stageRef.current.getBoundingClientRect()));
    };
    const pointerUp = (event) => {
        const moved = drag.current?.moved;
        drag.current = null;
        justDragged.current = Boolean(moved);
        if (moved) onDrop(marker, toShare(event.clientX, event.clientY, stageRef.current.getBoundingClientRect()));
    };

    return (
        <button
            type="button"
            className={`map-pin${selected ? ' is-selected' : ''}${movable ? ' is-movable' : ''}`}
            style={{ left: `${position.x * 100}%`, top: `${position.y * 100}%` }}
            aria-label={`Markierung ${marker.label} (${flagLabel(marker.flag)})`}
            onPointerDown={pointerDown}
            onPointerMove={pointerMove}
            onPointerUp={pointerUp}
            onPointerEnter={(event) => !drag.current && onHover(marker, event.currentTarget.firstChild)}
            onPointerLeave={() => onHover(null)}
            onClick={(event) => {
                event.stopPropagation();
                if (justDragged.current) {
                    justDragged.current = false;
                    return;
                }
                onSelect(marker);
            }}
        >
            <span className="map-pin__body" style={{ transform: `translate(-50%, -50%) scale(${1 / zoom})` }}>
                <MarkerIcon flag={marker.flag} />
                <span className="map-pin__label">{marker.label}</span>
            </span>
        </button>
    );
}

/** Card with the elements of the marker under the mouse: name, symbol, shop, NPC, start of the note. */
function MarkerPreview({ hover }) {
    const { marker, left, top, toLeft } = hover;
    const links = linkText(marker);
    const excerpt = noteExcerpt(marker.notes);
    return (
        <div className={`map-preview${toLeft ? ' map-preview--left' : ''}`} style={{ left, top, width: PREVIEW_WIDTH_PX }} role="tooltip">
            <div className="map-preview__head">
                <MarkerIcon flag={marker.flag} />
                <div>
                    <strong>{marker.label}</strong>
                    <small>{flagLabel(marker.flag)}</small>
                </div>
            </div>
            {links && <p className="map-preview__links">{links}</p>}
            {excerpt ? <p className="map-preview__note">{excerpt}</p> : <p className="map-preview__empty">Keine Notiz.</p>}
        </div>
    );
}

/**
 * Map with markers. Ctrl + wheel or the buttons zoom, dragging moves a zoomed map. In placing mode a click
 * sets a new marker; the movable marker can be dragged to a new place. Hovering a marker shows a preview.
 */
export default function MapView({
    src, alt, markers, selectedId = null, placing = false, movableId = null, compact = false, showLabels = true,
    onPlace, onSelect, onMove,
}) {
    const map = useMapView(src);
    const stageRef = useRef(null);
    const pan = useRef(null);
    const [dragged, setDragged] = useState(null);
    const [hover, setHover] = useState(null);

    const showPreview = (marker, iconElement) => {
        const viewport = map.viewportRef.current;
        if (!marker || !iconElement || !viewport || pan.current) {
            setHover(null);
            return;
        }
        const box = viewport.getBoundingClientRect();
        const icon = iconElement.getBoundingClientRect();
        const toLeft = icon.right - box.left + PREVIEW_GAP_PX + PREVIEW_WIDTH_PX > box.width;
        setHover({
            marker,
            toLeft,
            left: toLeft ? icon.left - box.left - PREVIEW_GAP_PX - PREVIEW_WIDTH_PX : icon.right - box.left + PREVIEW_GAP_PX,
            top: Math.max(0, icon.top - box.top),
        });
    };

    const pointerDown = (event) => {
        if (event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        pan.current = { x: event.clientX, y: event.clientY, view: map.view, moved: false };
    };
    const pointerMove = (event) => {
        if (!pan.current) return;
        const deltaX = event.clientX - pan.current.x;
        const deltaY = event.clientY - pan.current.y;
        if (Math.hypot(deltaX, deltaY) > CLICK_TOLERANCE_PX) pan.current.moved = true;
        if (pan.current.moved && map.view.zoom > MIN_ZOOM) map.pan(pan.current.view, deltaX, deltaY);
    };
    const pointerUp = (event) => {
        const click = pan.current && !pan.current.moved;
        pan.current = null;
        if (click && placing && stageRef.current) {
            const share = toShare(event.clientX, event.clientY, stageRef.current.getBoundingClientRect());
            if (share) onPlace?.(share);
        }
    };

    const cursor = placing ? 'crosshair' : map.view.zoom > MIN_ZOOM ? 'grab' : 'default';
    const classes = ['map-view', compact ? 'map-view--compact' : '', showLabels ? '' : 'map-view--no-labels'].filter(Boolean).join(' ');

    return (
        <div className={classes}>
            <div
                ref={map.viewportRef}
                className="map-view__viewport"
                style={{ cursor }}
                onPointerDown={pointerDown}
                onPointerMove={pointerMove}
                onPointerUp={pointerUp}
                onWheel={() => setHover(null)}
            >
                <div ref={stageRef} className="map-view__stage" style={map.stageStyle}>
                    <img src={src} alt={alt} className="map-view__image" draggable={false} onLoad={map.onImageLoad} />
                    {map.ready && markers.map((marker) => (
                        <MarkerPin
                            key={marker.id}
                            marker={marker}
                            position={dragged?.id === marker.id ? dragged : marker}
                            zoom={map.view.zoom}
                            selected={marker.id === selectedId}
                            movable={marker.id === movableId}
                            stageRef={stageRef}
                            onSelect={onSelect}
                            onHover={showPreview}
                            onDrag={(moving, share) => share && setDragged({ id: moving.id, ...share })}
                            onDrop={(moving, share) => { setDragged(null); if (share) onMove?.(moving, share); }}
                        />
                    ))}
                </div>
            </div>
            {hover && <MarkerPreview hover={hover} />}
            <div className="map-view__zoom" onPointerDown={(event) => event.stopPropagation()}>
                <button type="button" onClick={map.zoomIn} title="Vergrössern (Strg + Mausrad)">+</button>
                <button type="button" onClick={map.zoomOut} title="Verkleinern (Strg + Mausrad)">−</button>
                <button type="button" onClick={map.reset} title="Ganze Karte">⤢</button>
                <span>{Math.round(map.view.zoom * 100)} %</span>
            </div>
        </div>
    );
}
