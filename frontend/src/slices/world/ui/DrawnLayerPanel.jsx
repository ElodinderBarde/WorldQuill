function LayerRow({ layer, isShown, onToggle }) {
    return (
        <li className="map-layer-list__row">
            <label>
                <input type="checkbox" checked={isShown(layer)} onChange={() => onToggle(layer)} />
                <span>{layer.name}</span>
            </label>
        </li>
    );
}

/**
 * Layers of the Map Maker map of the place (and its grid): a checkbox shows or hides the layer on this map only, for
 * example secret passages or caves. A map with several height levels (Etagen) groups its layers by level: the switch of
 * a level shows or hides all its layers and the markers of that level. The markers have their own layers (MapLayerPanel).
 * levels: groups from drawnMapLevels.js (empty: one level); markerCounts: markers per level.
 */
export default function DrawnLayerPanel({
    layers, isShown, onToggle, levels = [], isLevelShown, onToggleLevel, markerCounts = {},
}) {
    if (layers.length === 0) return null;
    const grouped = new Set(levels.flatMap((group) => group.layers));
    const others = layers.filter((layer) => !grouped.has(layer));
    return (
        <section className="map-drawn-layers">
            <h3>{levels.length > 0 ? 'Etagen und Kartenebenen' : 'Kartenebenen'}</h3>
            {levels.map((group) => (
                <details key={group.level} className="map-level-group" open>
                    <summary>
                        <label onClick={(event) => event.stopPropagation()}>
                            <input type="checkbox" checked={isLevelShown(group)} onChange={() => onToggleLevel(group)}
                                   title="Etage mit ihren Markierungen zeigen oder ausblenden" />
                            <strong>{group.name}</strong>
                            {markerCounts[group.level] > 0 && <span className="map-level-group__count">{markerCounts[group.level]} Markierungen</span>}
                        </label>
                    </summary>
                    <ul className="map-layer-list">
                        {group.layers.map((layer) => <LayerRow key={layer.key} layer={layer} isShown={isShown} onToggle={onToggle} />)}
                    </ul>
                </details>
            ))}
            {others.length > 0 && (
                <ul className="map-layer-list">
                    {others.map((layer) => <LayerRow key={layer.key} layer={layer} isShown={isShown} onToggle={onToggle} />)}
                </ul>
            )}
        </section>
    );
}
