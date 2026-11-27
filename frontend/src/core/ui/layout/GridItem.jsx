/**
 * One GridStack widget. Position and size are grid units.
 */
export default function GridItem({ id, x, y, w, h, contentClassName = '', contentStyle, children }) {
    return (
        <div id={id} className="grid-stack-item" gs-x={x} gs-y={y} gs-w={w} gs-h={h}>
            <div className={`grid-stack-item-content ${contentClassName}`.trim()} style={contentStyle}>
                {children}
            </div>
        </div>
    );
}
