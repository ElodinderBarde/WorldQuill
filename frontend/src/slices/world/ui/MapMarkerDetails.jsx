import MarkdownView from '@/core/ui/markdown/MarkdownView.jsx';
import { flagIcon, flagLabel } from '../adapter/mapMarkerView.js';

/** Marker with its links (one click selects the shop or NPC on the home page) and its note. */
export default function MapMarkerDetails({ marker, onSelectShop, onSelectNpc, onEdit, onRemove }) {
    const icon = flagIcon(marker.flag);

    return (
        <div className="map-marker-details">
            <div className="map-marker-details__head">
                {icon ? <img src={icon} alt="" /> : <span className="map-pin__dot" />}
                <div>
                    <strong>{marker.label}</strong>
                    <small>{flagLabel(marker.flag)}</small>
                </div>
            </div>
            {marker.shopId && (
                <button type="button" onClick={() => onSelectShop?.(marker.shopId)} title="Shop auf der Startseite wählen">
                    Shop wählen: {marker.shopName}
                </button>
            )}
            {marker.npcId && (
                <button type="button" onClick={() => onSelectNpc?.(marker.npcId)} title="NPC auf der Startseite zeigen">
                    NPC zeigen: {marker.npcName}
                </button>
            )}
            {marker.noteSource && marker.noteSource !== 'OWN' && (
                <small>Gemeinsame Notiz mit {marker.noteSource === 'SHOP' ? `Shop ${marker.shopName}` : `NPC ${marker.npcName}`}</small>
            )}
            {marker.notes
                ? <MarkdownView value={marker.notes} className="map-marker-details__note" />
                : <p className="map-panel__hint">Keine Notiz.</p>}
            <div className="map-marker-form__actions">
                <button type="button" onClick={onEdit}>Bearbeiten</button>
                <button type="button" className="map-marker-details__remove" onClick={onRemove}>Löschen</button>
            </div>
        </div>
    );
}
