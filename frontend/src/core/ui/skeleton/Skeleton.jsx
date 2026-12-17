import './Skeleton.css';

const DEFAULT_LINES = 3;
// Widths of the bars in turn, so the placeholder looks like text and not like a table.
const LINE_WIDTHS = ['100%', '85%', '92%', '70%'];

/**
 * Grey placeholder bars while the content loads. Screen readers hear label instead of the bars.
 * lines: number of bars; block: one tall bar (picture, map) instead of text lines.
 */
export default function Skeleton({ lines = DEFAULT_LINES, block = false, label = 'Lädt …', className = '' }) {
    return (
        <div className={`rq-skeleton ${className}`.trim()} role="status" aria-busy="true">
            <span className="rq-skeleton__label">{label}</span>
            {block
                ? <span className="rq-skeleton__bar rq-skeleton__bar--block" aria-hidden="true" />
                : Array.from({ length: lines }, (_, index) => (
                    <span key={index} className="rq-skeleton__bar" style={{ width: LINE_WIDTHS[index % LINE_WIDTHS.length] }} aria-hidden="true" />
                ))}
        </div>
    );
}
