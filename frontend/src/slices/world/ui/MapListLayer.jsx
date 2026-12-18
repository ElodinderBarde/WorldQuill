/**
 * Eye switch of a row: shows or hides the layer, sub-group or element on the map. preventDefault: inside a summary
 * the click must not fold the group.
 */
export function EyeToggle({ hidden, what, onToggle }) {
    return (
        <button type="button" className={`map-eye${hidden ? ' is-off' : ''}`} aria-pressed={!hidden}
                title={hidden ? `${what} auf der Karte zeigen` : `${what} auf der Karte ausblenden`}
                aria-label={hidden ? `${what} zeigen` : `${what} ausblenden`}
                onClick={(event) => { event.preventDefault(); event.stopPropagation(); onToggle(); }}>
            {hidden ? '⊘' : '👁'}
        </button>
    );
}

/**
 * Header of a layer in the lists "Markierungen" and "Gebiete" of the large map: arrow to fold, eye for all elements of
 * the layer, name and count ("shown/all" when some are hidden).
 */
export function LayerHeader({ layer, open, onFold, onToggle }) {
    const count = layer.shownCount === layer.count ? `${layer.count}` : `${layer.shownCount}/${layer.count}`;
    return (
        <div className={`map-list-layer__head${layer.hidden ? ' is-hidden' : ''}`}>
            <button type="button" className="map-list-layer__fold" aria-expanded={open}
                    title={open ? 'Ebene zuklappen' : 'Ebene aufklappen'} onClick={onFold}>
                {open ? '▼' : '▶'}
            </button>
            <EyeToggle hidden={layer.hidden} what={`Ebene „${layer.name}“`} onToggle={onToggle} />
            <strong>{layer.name}</strong>
            <small>({count})</small>
        </div>
    );
}
