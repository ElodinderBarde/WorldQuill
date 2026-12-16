/**
 * One GridStack widget. Position and size are grid units.
 * id is also the GridStack id (gs-id): grid.save() returns it, so a stored layout finds the panel again.
 * title: name of the panel in the panel menu of narrow screens; without it the menu takes the first heading.
 * hidden: the user has hidden the panel (slice layout); it is not rendered.
 */
export default function GridItem({ id, title, x, y, w, h, hidden = false, contentClassName = '', contentStyle, children }) {
    if (hidden) return null;
    return (
        <div id={id} className="grid-stack-item" gs-id={id} gs-x={x} gs-y={y} gs-w={w} gs-h={h} data-panel-title={title}>
            <div className={`grid-stack-item-content ${contentClassName}`.trim()} style={contentStyle}>
                {children}
            </div>
        </div>
    );
}
