import { useEffect, useRef, useState } from 'react';
import { MIN_ZOOM, toShare } from '../usecase/mapGeometry.js';
import { useMapView } from '../usecase/useMapView.js';
import { DEFAULT_ICON_SCALE, flagLabel, linkText, markerColor, noteExcerpt } from '../adapter/mapMarkerView.js';
import { zoneAt, zoneCenter, zonePointsAttribute } from '../adapter/mapZoneView.js';
import MarkerIcon from './MarkerIcon.jsx';
import './MapView.css';

// A click that moves the mouse less than this is a click, not a pan or a drag.
const CLICK_TOLERANCE_PX = 4;
// Width of the preview card; near the right edge it opens to the left of the marker.
const PREVIEW_WIDTH_PX = 260;
const PREVIEW_GAP_PX = 14;
// Duration of the soft move to a highlighted element; the same value as the transition in MapView.css.
const GLIDE_MS = 400;

const PIN_BODY_STYLE = { transform: 'translate(-50%, -50%)' };

const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

/**
 * Marker: the centre of the icon lies exactly on the position, the name hangs below it outside the layout.
 * So neither the zoom nor a shown or hidden name moves the icon away from its place on the map. The pin grows and
 * shrinks with the zoom like the buildings of the map (no counter scale).
 */
function MarkerPin({ marker, position, selected, highlighted, movable, stageRef, onSelect, onOpen, onDrag, onDrop, onHover }) {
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
            className={`map-pin${selected ? ' is-selected' : ''}${highlighted ? ' is-highlighted' : ''}${movable ? ' is-movable' : ''}`}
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
            onDoubleClick={(event) => {
                event.stopPropagation();
                onOpen?.(marker);
            }}
        >
            <span className="map-pin__body" style={PIN_BODY_STYLE}>
                {highlighted && <span className="map-pin__halo" aria-hidden="true" />}
                <MarkerIcon marker={marker} />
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
                <MarkerIcon marker={marker} />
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

const NO_ZONES = [];

/**
 * Zones as SVG over the image (unit square, stretched to the image), their names in the middle, and the zone that
 * is being drawn (dashed line with its corners). The highlighted zone gets a glowing outline on top.
 */
function ZoneLayer({ zones, selectedZoneId, highlightedZoneId, zoneDraft, zoom }) {
    const highlightedZone = zones.find((zone) => zone.id === highlightedZoneId);
    const counterZoom = { transform: `translate(-50%, -50%) scale(${1 / zoom})` };
    return (
        <>
            <svg className="map-zones" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">
                {zones.map((zone) => (
                    <polygon key={zone.id} points={zonePointsAttribute(zone.points)}
                             className={zone.id === selectedZoneId ? 'is-selected' : ''}
                             style={{ '--zone-color': markerColor(zone.color) ?? 'var(--rq-accent-color)', fillOpacity: zone.opacity }} />
                ))}
                {highlightedZone && <polygon className="map-zones__halo" points={zonePointsAttribute(highlightedZone.points)} />}
                {zoneDraft?.length > 1 && <polyline className="map-zones__draft" points={zonePointsAttribute(zoneDraft)} />}
            </svg>
            {zones.map((zone) => {
                const center = zoneCenter(zone.points);
                return (
                    <span key={zone.id} className="map-zone-label" style={{ left: `${center.x * 100}%`, top: `${center.y * 100}%` }}>
                        <span style={counterZoom}>{zone.name}</span>
                    </span>
                );
            })}
            {zoneDraft?.map((point, index) => (
                // Corners have no id; their order is their identity.
                <span key={index} className="map-zone-corner"
                      style={{ left: `${point.x * 100}%`, top: `${point.y * 100}%`, ...counterZoom }} />
            ))}
        </>
    );
}

/**
 * Map with markers. Ctrl + wheel or the buttons zoom, dragging moves a zoomed map. In placing mode a click
 * sets a new marker; the movable marker can be dragged to a new place. Hovering a marker shows a preview.
 * A double click on a marker calls onOpen (for example: open the map of the linked place).
 */
const NO_OVERLAYS = [];
const SQRT3 = Math.sqrt(3);
const GRID_LINE_SHARE = 0.04;

/** Corners of a pointy-top hex around (x, y) whose flat sides lie cellM apart (as in the Map Maker). */
function hexPoints(x, y, cellM) {
    const radius = cellM / SQRT3;
    return Array.from({ length: 6 }, (_, index) => {
        const angle = (Math.PI / 180) * (60 * index - 90);
        return `${x + radius * Math.cos(angle)},${y + radius * Math.sin(angle)}`;
    }).join(' ');
}

/**
 * Grid of a Map Maker map over the place map, in meters (viewBox = map size). A repeated pattern stays sharp at every
 * zoom and costs no picture. Square: one cell per tile; hex: a tile holds the hexes of two rows.
 */
function GridOverlay({ grid }) {
    const { cellM, widthM, heightM } = grid;
    const hex = grid.shape === 'HEX';
    const tileHeight = hex ? SQRT3 * cellM : cellM;
    const stroke = { fill: 'none', stroke: grid.color, strokeWidth: cellM * GRID_LINE_SHARE };
    const hexCenters = [[0, 0], [cellM, 0], [cellM / 2, tileHeight / 2], [0, tileHeight], [cellM, tileHeight]];
    return (
        <svg className="map-view__grid" viewBox={`0 0 ${widthM} ${heightM}`} preserveAspectRatio="none" aria-hidden="true"
             style={{ opacity: grid.opacity }}>
            <defs>
                <pattern id="map-view-grid" width={cellM} height={tileHeight} patternUnits="userSpaceOnUse">
                    {hex
                        ? hexCenters.map(([x, y]) => <polygon key={`${x}-${y}`} points={hexPoints(x, y, cellM)} {...stroke} />)
                        : <path d={`M ${cellM} 0 L 0 0 L 0 ${cellM}`} {...stroke} />}
                </pattern>
            </defs>
            <rect width={widthM} height={heightM} fill="url(#map-view-grid)" />
        </svg>
    );
}

/**
 * highlightedId, highlightedZoneId: element highlighted from the list (ring or glowing outline). focus: { key, bounds }
 * brings the bounds into view once per key (soft move, without motion if the user prefers that). notice: short text
 * over the map. onMapClick: a click on the map that is no drag (also on a zone or in placing mode).
 */
export default function MapView({
    src, alt, markers, selectedId = null, placing = false, movableId = null, compact = false, showLabels = true,
    iconScale = DEFAULT_ICON_SCALE, zones = NO_ZONES, showZones = true, selectedZoneId = null, zoneDraft = null,
    overlays = NO_OVERLAYS, grid = null, highlightedId = null, highlightedZoneId = null, focus = null, notice = null,
    onPlace, onSelect, onMove, onOpen, onSelectZone, onMapClick,
}) {
    const map = useMapView(src);
    const stageRef = useRef(null);
    const pan = useRef(null);
    const [dragged, setDragged] = useState(null);
    const [hover, setHover] = useState(null);
    const [gliding, setGliding] = useState(false);
    // Only the key starts a move; the bounds are read from here so that a new render does not move the map again.
    const focusRef = useRef(focus);
    focusRef.current = focus;
    const focusKey = focus?.key ?? null;
    const { ready, focusOn, viewportRef } = map;

    useEffect(() => {
        if (focusKey == null || !ready) return undefined;
        focusOn(focusRef.current.bounds);
        const reduced = prefersReducedMotion();
        setGliding(!reduced);
        // Phone: the list stands below the map; the map scrolls into sight.
        viewportRef.current?.scrollIntoView?.({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
        const timer = setTimeout(() => setGliding(false), GLIDE_MS);
        return () => {
            clearTimeout(timer);
            setGliding(false);
        };
    }, [focusKey, ready, focusOn, viewportRef]);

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
        setGliding(false);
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
        if (!click || !stageRef.current) return;
        onMapClick?.();
        const share = toShare(event.clientX, event.clientY, stageRef.current.getBoundingClientRect());
        if (!share) return;
        if (placing) {
            onPlace?.(share);
            return;
        }
        // Zones take no pointer events (dragging over a zone must pan the map); a click finds the zone by geometry.
        const zone = showZones && onSelectZone ? zoneAt(zones, share) : null;
        if (zone) onSelectZone(zone);
    };

    const cursor = placing ? 'crosshair' : map.view.zoom > MIN_ZOOM ? 'grab' : 'default';
    const classes = ['map-view', compact ? 'map-view--compact' : '', showLabels ? '' : 'map-view--no-labels'].filter(Boolean).join(' ');

    return (
        <div className={classes} style={{ '--map-icon-scale': iconScale }}>
            <div
                ref={map.viewportRef}
                className="map-view__viewport"
                style={{ cursor }}
                onPointerDown={pointerDown}
                onPointerMove={pointerMove}
                onPointerUp={pointerUp}
                onWheel={() => setHover(null)}
            >
                <div ref={stageRef} className={`map-view__stage${gliding ? ' map-view__stage--gliding' : ''}`} style={map.stageStyle}>
                    <img src={src} alt={alt} className="map-view__image" draggable={false} onLoad={map.onImageLoad} />
                    {overlays.map((overlay) => (
                        <img key={overlay.key} src={overlay.src} alt="" className="map-view__image map-view__overlay" draggable={false} />
                    ))}
                    {grid && <GridOverlay grid={grid} />}
                    {map.ready && (
                        <ZoneLayer zones={showZones ? zones : NO_ZONES} selectedZoneId={selectedZoneId}
                                   highlightedZoneId={highlightedZoneId} zoneDraft={zoneDraft} zoom={map.view.zoom} />
                    )}
                    {map.ready && markers.map((marker) => (
                        <MarkerPin
                            key={marker.id}
                            marker={marker}
                            position={dragged?.id === marker.id ? dragged : marker}
                            selected={marker.id === selectedId}
                            highlighted={marker.id === highlightedId}
                            movable={marker.id === movableId}
                            stageRef={stageRef}
                            onSelect={onSelect}
                            onOpen={onOpen}
                            onHover={showPreview}
                            onDrag={(moving, share) => share && setDragged({ id: moving.id, ...share })}
                            onDrop={(moving, share) => { setDragged(null); if (share) onMove?.(moving, share); }}
                        />
                    ))}
                </div>
            </div>
            {hover && <MarkerPreview hover={hover} />}
            {notice && <p className="map-view__notice" role="status">{notice}</p>}
            <div className="map-view__zoom" onPointerDown={(event) => event.stopPropagation()}>
                <button type="button" onClick={map.zoomIn} title="Vergrössern (Strg + Mausrad)">+</button>
                <button type="button" onClick={map.zoomOut} title="Verkleinern (Strg + Mausrad)">−</button>
                <button type="button" onClick={map.reset} title="Ganze Karte">⤢</button>
                <span>{Math.round(map.view.zoom * 100)} %</span>
            </div>
        </div>
    );
}
