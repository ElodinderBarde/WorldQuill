/**
 * One GridStack widget. Position and size are grid units.
 * id is also the GridStack id (gs-id): grid.save() returns it, so a stored layout finds the panel again.
 */
export default function GridItem({ id, x, y, w, h, contentClassName = '', contentStyle, children }) {
    return (
        <div id={id} className="grid-stack-item" gs-id={id} gs-x={x} gs-y={y} gs-w={w} gs-h={h}>
            <div className={`grid-stack-item-content ${contentClassName}`.trim()} style={contentStyle}>
                {children}
            </div>
        </div>
    );
}
