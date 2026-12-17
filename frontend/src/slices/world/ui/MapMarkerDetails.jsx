import MarkdownView from '@/core/ui/markdown/MarkdownView.jsx';
import { flagLabel } from '../adapter/mapMarkerView.js';
import { leadsToMap } from '../adapter/mapFrames.js';
import MarkerIcon from './MarkerIcon.jsx';
import MarkerItemList from './MarkerItemList.jsx';

/** Marker with its links (one click selects the shop or NPC on the home page) and its note. */
export default function MapMarkerDetails({ marker, onSelectShop, onSelectNpc, onOpen, onEdit, onRemove }) {
    return (
        <div className="map-marker-details">
            <div className="map-marker-details__head">
                <span className="map-marker-details__icon"><MarkerIcon marker={marker} /></span>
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
            {onOpen && leadsToMap(marker) && (
                <button type="button" onClick={() => onOpen(marker)} title="Auch: Doppelklick auf die Markierung">
                    Karte öffnen: {marker.linkedLocationName ?? `Interieur ${marker.shopName}`}
                </button>
            )}
            {marker.clanId && <small>Clan: {marker.clanName}</small>}
            {marker.noteSource && marker.noteSource !== 'OWN' && (
                <small>Gemeinsame Notiz mit {marker.noteSource === 'SHOP' ? `Shop ${marker.shopName}` : `NPC ${marker.npcName}`}</small>
            )}
            <MarkerItemList key={marker.id} markerId={marker.id} />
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
