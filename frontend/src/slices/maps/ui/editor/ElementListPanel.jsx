import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Brush, PenLine, Pentagon, Search, StickyNote, Trash2 } from 'lucide-react';

import { assetThumbnailUrl } from '../../framework/canvas/assetImages.js';
import { ALL_TYPES, clickSelection, ELEMENT_TYPE_LABEL, elementRows, filterRows } from '../../usecase/elementList.js';
import { deleteElements } from '../../usecase/history.js';
import { isEditable } from '../../usecase/levels.js';
import { ELEMENT_TYPE, LAYER_KIND } from '../../usecase/mapDocument.js';
import { TOOL } from '../../usecase/useMapEditor.js';

/** Height of one row in pixels; the list draws only the rows in view (maps hold thousands of elements). */
const ROW_PIXELS = 32;
const EXTRA_ROWS = 8;
const TYPE_ICON = { PATH: PenLine, AREA: Pentagon, STROKE: Brush, NOTE: StickyNote };

/**
 * Elements of one layer ("Elemente"): search, type filter, selection like on the canvas (click, Ctrl, Shift),
 * view moves to the clicked element. Elements have no own visibility or lock: the layer decides that.
 * onFocus(element): moves the view to the element.
 */
export default function ElementListPanel({ editor, assetsById, onFocus }) {
    const { document, selection, setSelection, readOnly, run } = editor;
    const [chosenLayerId, setChosenLayerId] = useState(null);
    const [search, setSearch] = useState('');
    const [type, setType] = useState(ALL_TYPES);
    const anchorRef = useRef(null);
    const listLayers = useMemo(() => [...document.layers].reverse().filter((layer) => layer.kind !== LAYER_KIND.GRID), [document.layers]);
    // Without an own choice the list follows the active layer.
    const layer = listLayers.find((entry) => entry.id === chosenLayerId)
        ?? listLayers.find((entry) => entry.id === editor.activeLayer?.id) ?? listLayers[0] ?? null;
    const rows = useMemo(() => (layer ? elementRows(layer, assetsById) : []), [layer, assetsById]);
    const visibleRows = useMemo(() => filterRows(rows, search, type), [rows, search, type]);
    const selectedSet = useMemo(() => new Set(selection), [selection]);
    const selectable = Boolean(layer) && !readOnly && isEditable(layer, document.levels);

    if (!layer) return <p className="mm-muted">Keine Ebene mit Elementen.</p>;

    const choose = (row, event) => {
        const element = layer.elements.find((entry) => entry.id === row.id);
        if (!element) return;
        if (selectable) {
            const ctrl = event.ctrlKey || event.metaKey;
            const next = clickSelection({
                selection, id: row.id, anchorId: anchorRef.current, orderedIds: visibleRows.map((entry) => entry.id), ctrl, shift: event.shiftKey,
            });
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
                    {selectable ? ' · Ctrl oder Shift wählt mehrere' : ' · nur ansehen (Ebene gesperrt, andere Höhenstufe oder live)'}
                </p>
            </div>
            <VirtualRows
                rows={visibleRows}
                selectedSet={selectedSet}
                selection={selection}
                assetsById={assetsById}
                canDelete={selectable}
                onChoose={choose}
                onDelete={remove}
            />
        </div>
    );
}

/** Scrolling list that renders only the rows in view. */
function VirtualRows({ rows, selectedSet, selection, assetsById, canDelete, onChoose, onDelete }) {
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
    return (
        <div ref={scrollRef} className="mm-elements__scroll" onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}>
            {rows.length === 0 && <p className="mm-muted">Keine Elemente.</p>}
            <ul className="mm-elements__list" style={{ height: rows.length * ROW_PIXELS }}>
                {rows.slice(first, last).map((row, offset) => (
                    <ElementRow
                        key={row.id}
                        row={row}
                        top={(first + offset) * ROW_PIXELS}
                        selected={selectedSet.has(row.id)}
                        asset={row.assetId != null ? assetsById.get(row.assetId) : null}
                        canDelete={canDelete}
                        onChoose={onChoose}
                        onDelete={onDelete}
                    />
                ))}
            </ul>
        </div>
    );
}

const ElementRow = memo(function ElementRow({ row, top, selected, asset, canDelete, onChoose, onDelete }) {
    return (
        <li className={`mm-element ${selected ? 'is-selected' : ''}`} style={{ top, height: ROW_PIXELS }}>
            <button type="button" className="mm-element__name" onClick={(event) => onChoose(row, event)} title={`${ELEMENT_TYPE_LABEL[row.type]}: ${row.name}`}>
                <ElementIcon type={row.type} asset={asset} />
                <span>{row.name}</span>
            </button>
            {canDelete && (
                <button type="button" className="mm-icon-button mm-icon-button--small" onClick={() => onDelete(row)} title="Löschen" aria-label={`${row.name} löschen`}>
                    <Trash2 size={14} />
                </button>
            )}
        </li>
    );
});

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
