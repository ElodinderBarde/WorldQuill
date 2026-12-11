import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
    closestCenter, DndContext, DragOverlay, MeasuringStrategy, PointerSensor, useDraggable, useDroppable, useSensor, useSensors,
} from '@dnd-kit/core';
import { Brush, GripVertical, PenLine, Pentagon, Search, StickyNote, Trash2 } from 'lucide-react';

import { assetThumbnailUrl } from '../../framework/canvas/assetImages.js';
import {
    ALL_TYPES, clickSelection, dropOrder, ELEMENT_TYPE_LABEL, elementRows, filterRows, movingIds, stepOrder,
} from '../../usecase/elementList.js';
import { deleteElements, moveElementsTo } from '../../usecase/history.js';
import { isEditable } from '../../usecase/levels.js';
import { DROP_SIDE, ELEMENT_TYPE, LAYER_KIND } from '../../usecase/mapDocument.js';
import { TOOL } from '../../usecase/useMapEditor.js';

/** Height of one row in pixels; the list draws only the rows in view (maps hold thousands of elements). */
const ROW_PIXELS = 32;
const EXTRA_ROWS = 8;
const TYPE_ICON = { PATH: PenLine, AREA: Pentagon, STROKE: Brush, NOTE: StickyNote };
/** A click on the handle stays a click; dragging starts after this distance. */
const DRAG_START_PIXELS = 4;
// Rows mount and unmount while the list scrolls during a drag: the drop targets are measured on every render.
const MEASURING = { droppable: { strategy: MeasuringStrategy.Always } };
/** Alt + arrow key: one visible place up (-1) or down (+1) in the list. */
const STEP_KEYS = Object.freeze({ ArrowUp: -1, ArrowDown: 1 });
const DROP_EDGE = Object.freeze({ ABOVE: 'above', BELOW: 'below' });

/**
 * Elements of one layer ("Elemente"): search, type filter, selection like on the canvas (click, Ctrl, Shift),
 * view moves to the clicked element. Elements have no own visibility or lock: the layer decides that.
 * The handle of a row changes the drawing order by drag and drop (Alt + arrow key: one place).
 * onFocus(element): moves the view to the element.
 */
export default function ElementListPanel({ editor, assetsById, onFocus }) {
    const { document, selection, setSelection, readOnly, run } = editor;
    const [chosenLayerId, setChosenLayerId] = useState(null);
    const [search, setSearch] = useState('');
    const [type, setType] = useState(ALL_TYPES);
    const [drag, setDrag] = useState(null);
    const anchorRef = useRef(null);
    const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: DRAG_START_PIXELS } }));
    const listLayers = useMemo(() => [...document.layers].reverse().filter((layer) => layer.kind !== LAYER_KIND.GRID), [document.layers]);
    // Without an own choice the list follows the active layer.
    const layer = listLayers.find((entry) => entry.id === chosenLayerId)
        ?? listLayers.find((entry) => entry.id === editor.activeLayer?.id) ?? listLayers[0] ?? null;
    const rows = useMemo(() => (layer ? elementRows(layer, assetsById) : []), [layer, assetsById]);
    const visibleRows = useMemo(() => filterRows(rows, search, type), [rows, search, type]);
    const selectedSet = useMemo(() => new Set(selection), [selection]);
    const selectable = Boolean(layer) && !readOnly && isEditable(layer, document.levels);

    if (!layer) return <p className="mm-muted">Keine Ebene mit Elementen.</p>;

    const orderedIds = visibleRows.map((row) => row.id);

    const choose = (row, event) => {
        const element = layer.elements.find((entry) => entry.id === row.id);
        if (!element) return;
        if (selectable) {
            const ctrl = event.ctrlKey || event.metaKey;
            const next = clickSelection({ selection, id: row.id, anchorId: anchorRef.current, orderedIds, ctrl, shift: event.shiftKey });
            if (!event.shiftKey) anchorRef.current = row.id;
            if (editor.tool !== TOOL.SELECT && editor.tool !== TOOL.HAND) editor.setTool(TOOL.SELECT);
            setSelection(next);
        }
        onFocus(element);
    };

    const remove = (row) => {
        run(deleteElements([row.id], `${row.name} löschen`));
        setSelection(selection.filter((id) => id !== row.id));
    };

    const reorder = (order) => {
        if (order) run(moveElementsTo(order.ids, order.targetId, order.side));
    };

    const step = (row, event) => {
        const direction = STEP_KEYS[event.key];
        if (!selectable || !event.altKey || !direction) return;
        // The editor moves the selection on the map with the arrow keys; with Alt the key belongs to the list.
        event.preventDefault();
        event.stopPropagation();
        reorder(stepOrder({ orderedIds, selection, id: row.id, direction }));
    };

    const drop = drag ? dropOrder({ orderedIds, selection, activeId: drag.activeId, overId: drag.overId }) : null;
    const dropHint = drop ? { id: drop.targetId, edge: drop.side === DROP_SIDE.BACK ? DROP_EDGE.BELOW : DROP_EDGE.ABOVE } : null;
    const draggedRow = drag ? visibleRows.find((row) => row.id === drag.activeId) : null;

    return (
        <div className="mm-elements">
            <div className="mm-elements__head">
                <select value={layer.id} onChange={(event) => setChosenLayerId(event.target.value)} aria-label="Ebene">
                    {listLayers.map((entry) => <option key={entry.id} value={entry.id}>{entry.name} ({entry.elements.length})</option>)}
                </select>
                <label className="mm-search mm-search--small">
                    <Search size={14} aria-hidden="true" />
                    <input type="search" placeholder="Suchen" value={search} onChange={(event) => setSearch(event.target.value)} />
                </label>
                <select value={type} onChange={(event) => setType(event.target.value)} aria-label="Art">
                    <option value={ALL_TYPES}>Alle Arten</option>
                    {Object.entries(ELEMENT_TYPE_LABEL).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
                </select>
                <p className="mm-hint">
                    {visibleRows.length === rows.length ? `${rows.length} Elemente` : `${visibleRows.length} von ${rows.length} Elementen`}
                    {selectable ? ' · Ctrl oder Shift wählt mehrere · Griff ziehen ändert die Reihenfolge' : ' · nur ansehen (Ebene gesperrt, andere Höhenstufe oder live)'}
                </p>
            </div>
            <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                measuring={MEASURING}
                onDragStart={({ active }) => setDrag({ activeId: active.id, overId: null })}
                onDragOver={({ active, over }) => setDrag({ activeId: active.id, overId: over?.id ?? null })}
                onDragEnd={({ active, over }) => {
                    setDrag(null);
                    reorder(dropOrder({ orderedIds, selection, activeId: active.id, overId: over?.id }));
                }}
                onDragCancel={() => setDrag(null)}
            >
                <VirtualRows
                    rows={visibleRows}
                    selectedSet={selectedSet}
                    selection={selection}
                    assetsById={assetsById}
                    editable={selectable}
                    activeId={drag?.activeId ?? null}
                    dropHint={dropHint}
                    onChoose={choose}
                    onDelete={remove}
                    onStep={step}
                />
                {createPortal(
                    <DragOverlay dropAnimation={null}>
                        {draggedRow && (
                            <DragPreview
                                row={draggedRow}
                                asset={draggedRow.assetId != null ? assetsById.get(draggedRow.assetId) : null}
                                count={movingIds(orderedIds, selection, draggedRow.id).length}
                            />
                        )}
                    </DragOverlay>,
                    globalThis.document.body,
                )}
            </DndContext>
        </div>
    );
}

/**
 * Scrolling list that renders only the rows in view. The dragged row stays rendered when it scrolls out of view:
 * the drag and the auto-scroll of the list need its node.
 */
function VirtualRows({ rows, selectedSet, selection, assetsById, editable, activeId, dropHint, onChoose, onDelete, onStep }) {
    const scrollRef = useRef(null);
    const [scrollTop, setScrollTop] = useState(0);
    const [viewHeight, setViewHeight] = useState(0);

    useLayoutEffect(() => {
        const element = scrollRef.current;
        const observer = new ResizeObserver(([entry]) => setViewHeight(entry.contentRect.height));
        observer.observe(element);
        return () => observer.disconnect();
    }, []);

    // A single element selected on the canvas scrolls into view.
    const focusId = selection.length === 1 ? selection[0] : null;
    useEffect(() => {
        const element = scrollRef.current;
        const index = focusId == null ? -1 : rows.findIndex((row) => row.id === focusId);
        if (!element || index < 0) return;
        const top = index * ROW_PIXELS;
        if (top < element.scrollTop || top + ROW_PIXELS > element.scrollTop + element.clientHeight) {
            element.scrollTop = Math.max(0, top - element.clientHeight / 2);
        }
    }, [focusId, rows]);

    const first = Math.max(0, Math.floor(scrollTop / ROW_PIXELS) - EXTRA_ROWS);
    const last = Math.min(rows.length, Math.ceil((scrollTop + viewHeight) / ROW_PIXELS) + EXTRA_ROWS);
    const shown = rows.slice(first, last).map((row, offset) => ({ row, index: first + offset }));
    const activeIndex = activeId == null ? -1 : rows.findIndex((row) => row.id === activeId);
    if (activeIndex >= 0 && (activeIndex < first || activeIndex >= last)) shown.push({ row: rows[activeIndex], index: activeIndex });
    return (
        <div ref={scrollRef} className="mm-elements__scroll" onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}>
            {rows.length === 0 && <p className="mm-muted">Keine Elemente.</p>}
            <ul className="mm-elements__list" style={{ height: rows.length * ROW_PIXELS }}>
                {shown.map(({ row, index }) => (
                    <ElementRow
                        key={row.id}
                        row={row}
                        top={index * ROW_PIXELS}
                        selected={selectedSet.has(row.id)}
                        asset={row.assetId != null ? assetsById.get(row.assetId) : null}
                        editable={editable}
                        dropEdge={dropHint?.id === row.id ? dropHint.edge : null}
                        onChoose={onChoose}
                        onDelete={onDelete}
                        onStep={onStep}
                    />
                ))}
            </ul>
        </div>
    );
}

const ElementRow = memo(function ElementRow({ row, top, selected, asset, editable, dropEdge, onChoose, onDelete, onStep }) {
    const { attributes, listeners, setNodeRef: setDragNode, setActivatorNodeRef, isDragging } = useDraggable({ id: row.id, disabled: !editable });
    const { setNodeRef: setDropNode } = useDroppable({ id: row.id, disabled: !editable });
    const setNode = useCallback((node) => {
        setDragNode(node);
        setDropNode(node);
    }, [setDragNode, setDropNode]);
    const classes = ['mm-element', selected && 'is-selected', isDragging && 'is-dragging', dropEdge && `is-drop-${dropEdge}`].filter(Boolean).join(' ');
    return (
        <li ref={setNode} className={classes} style={{ top, height: ROW_PIXELS }} onKeyDown={(event) => onStep(row, event)}>
            {editable && (
                <button
                    type="button"
                    ref={setActivatorNodeRef}
                    className="mm-element__handle"
                    title="Ziehen ändert die Reihenfolge (Alt + Pfeil: eine Stelle)"
                    aria-label={`${row.name} verschieben`}
                    {...attributes}
                    {...listeners}
                >
                    <GripVertical size={14} aria-hidden="true" />
                </button>
            )}
            <button type="button" className="mm-element__name" onClick={(event) => onChoose(row, event)} title={`${ELEMENT_TYPE_LABEL[row.type]}: ${row.name}`}>
                <ElementIcon type={row.type} asset={asset} />
                <span>{row.name}</span>
            </button>
            {editable && (
                <button type="button" className="mm-icon-button mm-icon-button--small" onClick={() => onDelete(row)} title="Löschen" aria-label={`${row.name} löschen`}>
                    <Trash2 size={14} />
                </button>
            )}
        </li>
    );
});

/** Row under the pointer while dragging; count: number of moved elements. */
function DragPreview({ row, asset, count }) {
    return (
        <div className="mm-element-drag">
            <ElementIcon type={row.type} asset={asset} />
            <span>{count > 1 ? `${row.name} und ${count - 1} weitere` : row.name}</span>
        </div>
    );
}

function ElementIcon({ type, asset }) {
    const [thumbnail, setThumbnail] = useState(null);
    useEffect(() => {
        if (!asset) return undefined;
        let active = true;
        assetThumbnailUrl(asset).then((url) => active && setThumbnail(url)).catch(() => active && setThumbnail(null));
        return () => {
            active = false;
        };
    }, [asset]);
    if (type === ELEMENT_TYPE.STAMP) {
        return <span className="mm-element__icon">{thumbnail && <img src={thumbnail} alt="" draggable={false} />}</span>;
    }
    const Icon = TYPE_ICON[type] ?? PenLine;
    return <span className="mm-element__icon"><Icon size={14} aria-hidden="true" /></span>;
}
