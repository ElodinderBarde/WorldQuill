import { Fragment } from 'react';
import LoadMoreTrigger from './LoadMoreTrigger.jsx';

const defaultRowKey = (row, index) => row?.id ?? index;
const phoneClass = (column) => (column.phoneHidden && 'rq-phone-hidden') || (column.phoneOnly && 'rq-phone-only') || null;
const cellClass = (column) => [column.className, phoneClass(column)].filter(Boolean).join(' ') || undefined;

function renderCell(column, row, index) {
    if (column.render) return column.render(row, index);
    return row?.[column.key] ?? '-';
}

/**
 * Table of entities driven by a column configuration.
 *
 * column: { key, label, render?: (row, index) => node, className?, phoneHidden?, phoneOnly? }
 * phoneHidden: the phone card (rq-table--stack) leaves the column out, to keep the card short.
 * phoneOnly: the column exists only in the phone card (for example one name instead of two name columns).
 * renderExpandedRow: optional second row under the row whose key equals expandedRowKey.
 * onLoadMore: with hasMore, the list loads the next page when the user scrolls to its end.
 * The wrapper always scrolls (rq-table-scroll): it fills the rest of the panel and the header stays on top.
 */
export default function EntityList({
    rows = [],
    columns,
    getRowKey = defaultRowKey,
    onSelect,
    onDoubleClick,
    isSelected,
    getRowStyle,
    expandedRowKey,
    renderExpandedRow,
    emptyText = 'Keine Daten vorhanden',
    className = 'board-table-container',
    tableClassName = 'board-table',
    rowClassName = 'board-row',
    onLoadMore,
    hasMore = false,
    loadingMore = false,
}) {
    const safeRows = Array.isArray(rows) ? rows : [];

    return (
        <div className={`rq-table-scroll ${className}`.trim()}>
            <table className={`rq-table rq-table--stack ${tableClassName}`.trim()}>
                <thead>
                    <tr>
                        {/* width: fixed width of a column (CSS length); needed with table-layout: fixed for button columns. */}
                        {columns.map((column) => (
                            <th key={column.key} className={phoneClass(column) ?? undefined} style={column.width ? { width: column.width } : undefined}>{column.label}</th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {safeRows.length === 0 && emptyText !== null && (
                        <tr>
                            <td colSpan={columns.length} style={{ textAlign: 'center', opacity: 0.6 }}>{emptyText}</td>
                        </tr>
                    )}

                    {safeRows.map((row, index) => {
                        const rowKey = getRowKey(row, index);
                        const selected = isSelected?.(row) ?? false;

                        return (
                            <Fragment key={rowKey}>
                                <tr
                                    className={`${rowClassName}${selected ? ' is-selected' : ''}`}
                                    style={{ cursor: 'pointer', ...getRowStyle?.(row, index, selected) }}
                                    onClick={() => onSelect?.(row)}
                                    onDoubleClick={(event) => onDoubleClick?.(row, event)}
                                >
                                    {columns.map((column) => (
                                        <td key={column.key} className={cellClass(column)}
                                            data-label={typeof column.label === 'string' && column.label ? column.label : undefined}>
                                            {renderCell(column, row, index)}
                                        </td>
                                    ))}
                                </tr>
                                {renderExpandedRow && expandedRowKey === rowKey && (
                                    <tr>
                                        <td colSpan={columns.length}>{renderExpandedRow(row)}</td>
                                    </tr>
                                )}
                            </Fragment>
                        );
                    })}
                    {onLoadMore && hasMore && (
                        <LoadMoreTrigger as="tr" colSpan={columns.length} onVisible={onLoadMore} loading={loadingMore} />
                    )}
                </tbody>
            </table>
        </div>
    );
}
