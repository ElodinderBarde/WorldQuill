import { flagIcon, linkText, listEntryClass, markerColor } from '../adapter/mapMarkerView.js';
import { useFoldedLayers } from '../usecase/useFoldedLayers.js';
import { EyeToggle, LayerHeader } from './MapListLayer.jsx';

function GroupIcon({ flag }) {
    const icon = flagIcon(flag);
    return icon ? <img src={icon} alt="" /> : <span className="map-pin__dot" />;
}

/** Small colored dot in front of the name: the color of the marker. */
function ColorDot({ color }) {
    const hex = markerColor(color);
    return hex ? <span className="map-marker-list__color" style={{ background: hex }} aria-hidden="true" /> : null;
}

/**
 * Markers grouped by layer (markerListTree), inside a layer by symbol (buildings, NPC symbols, pins). Each layer,
 * sub-group and marker has an eye switch; a hidden element stays in the list (greyed) so that it can be shown again.
 * A click on an entry highlights it on the map, also a hidden one (shown with a hint while highlighted).
 * highlightedId: the marker highlighted on the map (aria-pressed: a second click ends the highlight).
 */
export default function MapMarkerList({
    tree, selectedId, highlightedId = null, onSelect, onToggleLayer, onToggleSymbol, onToggleMarker,
}) {
    const folds = useFoldedLayers();
    if (tree.length === 0) return <p className="map-panel__hint">Keine Markierungen für diesen Filter.</p>;

    return (
        <div className="map-marker-groups">
            {tree.map((layer) => (
                <section key={layer.key} className="map-list-layer">
                    <LayerHeader layer={layer} open={folds.isOpen(layer.key)} onFold={() => folds.toggle(layer.key)}
                                 onToggle={() => onToggleLayer(layer.key)} />
                    {folds.isOpen(layer.key) && layer.groups.map((group) => (
                        <details key={group.key} open className={`map-marker-group${group.hidden ? ' is-hidden' : ''}`}>
                            <summary>
                                <EyeToggle hidden={group.hidden} what={`Gruppe „${group.label}“`}
                                           onToggle={() => onToggleSymbol(group.key)} />
                                <GroupIcon flag={group.flag} />
                                <span>{group.label}</span>
                                <small>({group.count})</small>
                            </summary>
                            <ul className="map-marker-list">
                                {group.entries.map(({ marker, hidden, shown }) => (
                                    <li key={marker.id} className={shown ? undefined : 'is-hidden'}>
                                        <EyeToggle hidden={hidden} what={`„${marker.label}“`} onToggle={() => onToggleMarker(marker.id)} />
                                        <button type="button" className={listEntryClass(marker.id === selectedId, marker.id === highlightedId)}
                                                aria-pressed={marker.id === highlightedId}
                                                title={shown ? 'Auf der Karte hervorheben (nochmals: aufheben)'
                                                    : 'Ausgeblendet: nur hervorgehoben sichtbar (nochmals: aufheben)'}
                                                onClick={() => onSelect(marker)}>
                                            <span>
                                                <strong><ColorDot color={marker.color} />{marker.label}</strong>
                                                {linkText(marker) && <small>{linkText(marker)}</small>}
                                            </span>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </details>
                    ))}
                </section>
            ))}
        </div>
    );
}
