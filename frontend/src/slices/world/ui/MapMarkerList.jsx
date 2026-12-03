import { flagIcon, groupMarkersBySymbol, linkText, markerColor } from '../adapter/mapMarkerView.js';

function GroupIcon({ flag }) {
    const icon = flagIcon(flag);
    return icon ? <img src={icon} alt="" /> : <span className="map-pin__dot" />;
}

/** Small colored dot in front of the name: the color of the marker. */
function ColorDot({ color }) {
    const hex = markerColor(color);
    return hex ? <span className="map-marker-list__color" style={{ background: hex }} aria-hidden="true" /> : null;
}

/** Markers grouped and sorted by symbol (buildings, NPC symbols, pins); each group can be closed. */
export default function MapMarkerList({ markers, selectedId, onSelect }) {
    const groups = groupMarkersBySymbol(markers);
    if (groups.length === 0) return <p className="map-panel__hint">Keine Markierungen für diesen Filter.</p>;

    return (
        <div className="map-marker-groups">
            {groups.map((group) => (
                <details key={group.flag || 'pin'} open className="map-marker-group">
                    <summary>
                        <GroupIcon flag={group.flag} />
                        <span>{group.label}</span>
                        <small>({group.markers.length})</small>
                    </summary>
                    <ul className="map-marker-list">
                        {group.markers.map((marker) => (
                            <li key={marker.id}>
                                <button type="button" className={marker.id === selectedId ? 'is-selected' : ''} onClick={() => onSelect(marker)}>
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
        </div>
    );
}
