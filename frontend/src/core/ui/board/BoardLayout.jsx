import './Board.css';
import Skeleton from '@/core/ui/skeleton/Skeleton.jsx';

function BoardListState({ loading, error, children }) {
    if (loading) {
        return (
            <Skeleton lines={6} className="board-skeleton" />
        );
    }
    if (error) {
        return (
            <div className="board-state-overlay">
                <span className="board-state-text board-state-error">{error}</span>
            </div>
        );
    }
    return children;
}

/**
 * Board with four areas: form and filter on the left, list in the middle, detail on the right.
 * Loading and error replace only the list; form and filter stay usable.
 */
export default function BoardLayout({ form, filter, list, detail, hasSelection = false, loading = false, error = null }) {
    return (
        <div className="board-layout">
            <div className="board-col-left">
                <div className="board-cell board-cell-form">{form}</div>
                <div className="board-cell board-cell-filter">{filter}</div>
            </div>

            <div className="board-cell board-cell-list" style={{ flex: hasSelection ? '5' : '9' }}>
                <BoardListState loading={loading} error={error}>{list}</BoardListState>
            </div>

            <div
                className={`board-cell board-cell-detail${hasSelection ? ' detail-active' : ''}`}
                style={{ flex: hasSelection ? '4' : '0' }}
            >
                {detail}
            </div>
        </div>
    );
}
