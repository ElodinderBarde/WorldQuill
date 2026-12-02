import { useState } from 'react';
import Modal from '@/core/ui/modal/Modal.jsx';
import { usePersistedState } from '@/core/adapter/hooks/usePersistedState.js';
import { toLocationDisplayName, toLocationMapPath } from '../adapter/locationConverter.js';
import { MARKER_FILTER_ALL, filterMarkers, flagLabel, linkText } from '../adapter/mapMarkerView.js';
import { useMapMarkers } from '../usecase/useMapMarkers.js';
import { IMAGE_SUBJECT } from '@/slices/gallery/framework/api/galleryGateway.js';
import { useGalleryImages } from '@/slices/gallery/usecase/useGalleryImages.js';
import { useGalleryImageUrl } from '@/slices/gallery/usecase/useGalleryImageUrl.js';
import ImageUploadButton from '@/slices/gallery/ui/ImageUploadButton.jsx';
import MapView from './MapView.jsx';
import MapMarkerForm from './MapMarkerForm.jsx';
import MapMarkerDetails from './MapMarkerDetails.jsx';
import MapMarkerFilter from './MapMarkerFilter.jsx';
import MapMarkerList from './MapMarkerList.jsx';
import './MapView.css';

const MODE = { VIEW: 'view', EDIT: 'edit', NEW: 'new' };
const DRAFT_ID = 'draft';
// Filter and names shown: the same in the small and the large map, and after a reload.
const FILTER_KEY = 'map.filter';
const LABELS_KEY = 'map.showLabels';

const KIND_LABELS = { building: 'Gebäude', npc: 'NPC' };

function filterText(filter) {
    return [KIND_LABELS[filter.kind], filter.flag ? flagLabel(filter.flag) : null].filter(Boolean).join(' · ');
}

/**
 * Map of the selected location with markers. On the home page: small view; a click on a marker with a shop or
 * NPC selects it at once. The large view: marker list (left, by symbol, with filter), map, details and form (right).
 */
export default function LocationMap({ selectedLocation, shops = [], allShops = shops, onSelectShop, onSelectNpc }) {
    const locationId = selectedLocation?.locationId ?? null;
    // An uploaded map (gallery) wins over the old file in public/Maps.
    const uploadedMap = useGalleryImages(IMAGE_SUBJECT.LOCATION_MAP, locationId);
    const uploadedMapUrl = useGalleryImageUrl(uploadedMap.images[0]?.id ?? null);
    const imagePath = uploadedMapUrl ?? toLocationMapPath(selectedLocation);
    const markerApi = useMapMarkers(imagePath ? locationId : null);
    const [selectedId, setSelectedId] = useState(null);
    const [mode, setMode] = useState(MODE.VIEW);
    const [draft, setDraft] = useState(null);
    const [placing, setPlacing] = useState(false);
    const [expanded, setExpanded] = useState(false);
    const [storedFilter, setFilter] = usePersistedState(FILTER_KEY);
    const [storedLabels, setShowLabels] = usePersistedState(LABELS_KEY);
    const filter = storedFilter ?? MARKER_FILTER_ALL;
    const showLabels = storedLabels ?? true;

    const mapUpload = (label) => (
        <ImageUploadButton label={label} disabled={uploadedMap.status.busy || locationId == null}
                           onFiles={(files) => uploadedMap.upload(files)} />
    );

    if (!imagePath) {
        return (
            <div className="map-panel__hint map-panel__empty">
                <span>Keine Karte verfügbar</span>
                {locationId != null && mapUpload('Karte hochladen')}
                {uploadedMap.status.error && <span className="map-panel__error">{uploadedMap.status.error}</span>}
            </div>
        );
    }

    const selected = markerApi.markers.find((marker) => marker.id === selectedId) ?? null;
    const visibleMarkers = filterMarkers(markerApi.markers, filter);
    const shownMarkers = draft ? [...visibleMarkers, { ...draft, id: DRAFT_ID }] : visibleMarkers;
    const filtered = filter.kind !== MARKER_FILTER_ALL.kind || filter.flag !== '';

    const select = (marker) => {
        if (marker.id === DRAFT_ID) return;
        setSelectedId(marker.id);
        setMode(MODE.VIEW);
        setDraft(null);
        if (marker.shopId) onSelectShop?.(marker.shopId);
        if (marker.npcId) onSelectNpc?.(marker.npcId);
    };

    const place = (share) => {
        setPlacing(false);
        setDraft({ ...share, label: '', flag: null, shopId: null, npcId: null, notes: '' });
        setMode(MODE.NEW);
        setExpanded(true);
    };

    const move = (marker, share) => (marker.id === DRAFT_ID
        ? setDraft((current) => ({ ...current, ...share }))
        : markerApi.move(marker, share));

    const saveNew = async (fields, notes) => {
        // The position comes from the map (the marker may have been moved while the form was open).
        const saved = await markerApi.create({ ...draft, ...fields, x: draft.x, y: draft.y });
        if (!saved) return;
        if (notes?.trim()) await markerApi.saveNote(saved, notes);
        setDraft(null);
        setSelectedId(saved.id);
        setMode(MODE.VIEW);
    };

    const saveEdit = async (fields, notes) => {
        const saved = await markerApi.update({ ...selected, ...fields, x: selected.x, y: selected.y });
        if (!saved) return;
        // notes null: the note source changed; the marker shows the other note now, nothing is written.
        if (notes !== null && notes !== (selected.notes ?? '')) await markerApi.saveNote(saved, notes);
        setMode(MODE.VIEW);
    };

    const remove = async (marker) => {
        if (await markerApi.remove(marker)) setSelectedId(null);
    };

    const cancel = () => {
        setDraft(null);
        setMode(MODE.VIEW);
    };

    const panel = () => {
        if (mode === MODE.NEW && draft) {
            return (
                <>
                    <h3>Neue Markierung</h3>
                    <p className="map-panel__hint">Die Markierung lässt sich auf der Karte noch verschieben.</p>
                    <MapMarkerForm marker={draft} locationId={locationId} shops={shops} allShops={allShops} busy={markerApi.status.busy}
                                   onSave={saveNew} onCancel={cancel} />
                </>
            );
        }
        if (mode === MODE.EDIT && selected) {
            return (
                <>
                    <h3>Markierung bearbeiten</h3>
                    <p className="map-panel__hint">Zum Verschieben die Markierung auf der Karte ziehen.</p>
                    <MapMarkerForm marker={selected} locationId={locationId} shops={shops} allShops={allShops} busy={markerApi.status.busy}
                                   onSave={saveEdit} onCancel={cancel} />
                </>
            );
        }
        if (selected) {
            return (
                <MapMarkerDetails marker={selected} onSelectShop={onSelectShop} onSelectNpc={onSelectNpc}
                                  onEdit={() => setMode(MODE.EDIT)} onRemove={() => remove(selected)} />
            );
        }
        return <p className="map-panel__hint">Eine Markierung in der Liste oder auf der Karte wählen, oder „+ Markierung“.</p>;
    };

    const placeButton = (
        <button type="button" aria-pressed={placing} onClick={() => setPlacing((current) => !current)}
                title="Danach auf die Karte klicken">{placing ? 'Klick auf die Karte …' : '+ Markierung'}</button>
    );

    const mapView = (compact) => (
        <MapView src={imagePath} alt={`Karte von ${toLocationDisplayName(selectedLocation)}`} markers={shownMarkers}
                 selectedId={selectedId} placing={placing} compact={compact} showLabels={showLabels}
                 movableId={mode === MODE.NEW ? DRAFT_ID : mode === MODE.EDIT ? selectedId : null}
                 onPlace={place} onSelect={select} onMove={move} />
    );

    return (
        <div className="location-map">
            <div className="map-toolbar">
                {placeButton}
                <button type="button" onClick={() => setExpanded(true)}>Grosse Karte</button>
                <button type="button" aria-pressed={showLabels} onClick={() => setShowLabels(!showLabels)}
                        title="Namen der Markierungen auf der Karte zeigen oder ausblenden">Namen</button>
                {filtered && (
                    <button type="button" className="map-toolbar__filter" onClick={() => setFilter(MARKER_FILTER_ALL)}
                            title="Filter aufheben">Filter: {filterText(filter)} ✕</button>
                )}
            </div>
            <div className="location-map__map">{!expanded && mapView(true)}</div>
            {selected && !expanded && (
                <div className="location-map__caption">
                    <strong>{selected.label}</strong>
                    <span>{linkText(selected)}</span>
                    <button type="button" onClick={() => setExpanded(true)}>Details</button>
                </div>
            )}
            {markerApi.status.message && <p className="map-panel__error">{markerApi.status.message}</p>}

            {expanded && (
                <Modal onClose={() => setExpanded(false)} contentClassName="map-workspace" lockBodyScroll>
                    <aside className="map-workspace__list">
                        <h3>Markierungen ({visibleMarkers.length}{filtered ? ` von ${markerApi.markers.length}` : ''})</h3>
                        <MapMarkerFilter markers={markerApi.markers} filter={filter} onChange={setFilter}
                                         showLabels={showLabels} onToggleLabels={setShowLabels} />
                        <MapMarkerList markers={visibleMarkers} selectedId={selectedId} onSelect={select} />
                    </aside>
                    <div className="map-workspace__map">{mapView(false)}</div>
                    <aside className="map-workspace__panel">
                        <div className="map-workspace__head">
                            <h2>{toLocationDisplayName(selectedLocation)}</h2>
                            <button type="button" onClick={() => { cancel(); setExpanded(false); }} title="Schliessen">✖</button>
                        </div>
                        <div className="map-toolbar">
                            {placeButton}
                            {mapUpload('Karte ersetzen')}
                        </div>
                        {uploadedMap.status.error && <p className="map-panel__error">{uploadedMap.status.error}</p>}
                        {markerApi.status.message && <p className="map-panel__error">{markerApi.status.message}</p>}
                        {panel()}
                    </aside>
                </Modal>
            )}
        </div>
    );
}
