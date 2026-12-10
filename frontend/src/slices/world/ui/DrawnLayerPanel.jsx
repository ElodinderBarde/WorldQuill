/**
 * Layers of the Map Maker map of the place (and its grid): a checkbox shows or hides the layer on this map only, for
 * example secret passages or caves. The markers have their own layers (MapLayerPanel).
 */
export default function DrawnLayerPanel({ layers, isShown, onToggle }) {
    if (layers.length === 0) return null;
    return (
        <section className="map-drawn-layers">
            <h3>Kartenebenen</h3>
            <ul className="map-layer-list">
                {layers.map((layer) => (
                    <li key={layer.key} className="map-layer-list__row">
                        <label>
                            <input type="checkbox" checked={isShown(layer)} onChange={() => onToggle(layer)} />
                            <span>{layer.name}</span>
                        </label>
                    </li>
                ))}
            </ul>
        </section>
    );
}
