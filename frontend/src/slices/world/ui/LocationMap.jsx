import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '@/core/ui/modal/Modal.jsx';
import { usePersistedState } from '@/core/adapter/hooks/usePersistedState.js';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import {
    DEFAULT_ICON_SCALE, ICON_SCALES, MARKER_FILTER_ALL, filterMarkers, flagLabel, groupMarkersBySymbol, isFiltered, linkText, withFilterGroup,
} from '../adapter/mapMarkerView.js';
import {
    FRAME_KIND, floorLabel, frameKey, leadsToMap, placeFrame, shopFrame, targetFrame, worldFrame,
} from '../adapter/mapFrames.js';
import { getLocations } from '../framework/api/locationGateway.js';
import { DEFAULT_ZONE_COLOR, DEFAULT_ZONE_OPACITY, MIN_ZONE_POINTS } from '../adapter/mapZoneView.js';
import { useMapMarkers } from '../usecase/useMapMarkers.js';
import { useMapZones } from '../usecase/useMapZones.js';
import { useMapFilterGroups } from '../usecase/useMapFilterGroups.js';
import { useMapLayers } from '../usecase/useMapLayers.js';
import { useMapViewState } from '../usecase/useMapViewState.js';
import { countByLayer, symbolGroupsByLayer } from '../adapter/mapLayerView.js';
import {
    hiddenSummary, isMarkerShown, isZoneShown, markerListTree, resolveVisibility, showAllViewState, toggleLayerInViewState,
    toggleViewState, zoneListTree,
} from '../adapter/mapVisibility.js';
import { GRID_LAYER, drawnLayerShown, toggleDrawnLayer } from '../adapter/drawnMapLayerView.js';
import {
    defaultMarkerLevel, hiddenLevels, isOnShownLevel, levelGroups, levelShown, toggleLevel,
} from '../adapter/drawnMapLevels.js';
import { useMapSource } from '../usecase/useMapSource.js';
import {
    HIGHLIGHT_KIND, highlightBounds, highlightedItem, toggleHighlight, withHighlighted,
} from '../usecase/mapHighlight.js';
import { useMapTrail } from '../usecase/useMapTrail.js';
import { useWorlds } from '../usecase/worldsContext.js';
import ImageUploadButton from '@/slices/gallery/ui/ImageUploadButton.jsx';
import UploadProgress from '@/slices/gallery/ui/UploadProgress.jsx';
import MapView from './MapView.jsx';
import MapMarkerForm from './MapMarkerForm.jsx';
import MapMarkerDetails from './MapMarkerDetails.jsx';
import MapMarkerFilter from './MapMarkerFilter.jsx';
import MapMarkerList from './MapMarkerList.jsx';
import { MapZoneList, ZoneDetails, ZoneDrawing, ZoneForm } from './MapZonePanel.jsx';
import { MapLayerPanel } from './MapLayerPanel.jsx';
import DrawnLayerPanel from './DrawnLayerPanel.jsx';
import NoticeBoardModal from '@/slices/quest/ui/NoticeBoardModal.jsx';
import { placeKindOf } from '@/slices/quest/usecase/noticeBoard.js';
import './MapView.css';
import Skeleton from '@/core/ui/skeleton/Skeleton.jsx';

const MODE = { VIEW: 'view', EDIT: 'edit', NEW: 'new', DRAW_ZONE: 'drawZone', ZONE_FORM: 'zoneForm' };
const DRAFT_ID = 'draft';
// Filter and names shown: the same in the small and the large map, and after a reload.
const FILTER_KEY = 'map.filter';
const LABELS_KEY = 'map.showLabels';
const ICON_SCALE_KEY = 'map.iconScale';
const ZONES_KEY = 'map.showZones';
// Shown layers of Map Maker maps (overrides of the default per map, see drawnMapLayerView.js).
const DRAWN_LAYERS_KEY = 'map.drawnLayers';
// Markers and zones need a shown map picture (also on the drawn floor of a shop interior, while it is rendered).
const NO_SCOPE_HINT = 'Markierungen und Gebiete brauchen ein Kartenbild';
const NEW_ZONE = { name: '', color: DEFAULT_ZONE_COLOR, opacity: DEFAULT_ZONE_OPACITY, points: [] };
const NO_LOCATIONS = [];
const NO_SHOPS = [];

const KIND_LABELS = { building: 'Gebäude', special: 'Spezial', npc: 'NPC' };
const REVEALED_NOTICE = 'ist ausgeblendet und nur hervorgehoben sichtbar';

const UPLOAD_LABELS = {
    [FRAME_KIND.PLACE]: { first: 'Karte hochladen', next: 'Karte ersetzen' },
    [FRAME_KIND.WORLD]: { first: 'Weltkarte hochladen', next: 'Weltkarte ersetzen' },
    [FRAME_KIND.SHOP]: { first: 'Stockwerk hochladen', next: '+ Stockwerk' },
};

/** Markers per Etage: { level: count }. */
function markerCountsByLevel(markers) {
    return markers.reduce((counts, marker) => (marker.level == null
        ? counts
        : { ...counts, [marker.level]: (counts[marker.level] ?? 0) + 1 }), {});
}

function filterText(filter) {
    return [filter.groupName, KIND_LABELS[filter.kind], filter.flag ? flagLabel(filter.flag) : null].filter(Boolean).join(' · ');
}

/** Tabs of the floors of a shop interior. */
function FloorTabs({ floors, floorId, onSelect }) {
    if (floors.length < 2) return null;
    return (
        <div className="map-floors" role="tablist" aria-label="Stockwerke">
            {floors.map((floor, index) => (
                <button key={floor.id} type="button" role="tab" aria-selected={floor.id === floorId}
                        className={floor.id === floorId ? 'is-selected' : ''} onClick={() => onSelect(floor.id)}>
                    {floorLabel(floor, index)}
                </button>
            ))}
        </div>
    );
}

/**
 * Map of the selected location with markers. On the home page: small view; a click on a marker with a shop or
 * NPC selects it at once. The large view: marker list (left, by symbol, with filter), map, details and form (right).
 * A double click on a marker opens the map behind it (linked place or shop interior with floors); "Zurück" returns.
 * With onSelectLocation (home page) a linked place becomes the selected place of the page, and its map the start map.
 * "Weltkarte" opens the world map of the active world.
 * renderWorkspaceAction({ drawnMapId, title }): extra button of the large map from the comproot (e.g. player view in Foundry).
 */
export default function LocationMap({ selectedLocation, shops = [], allShops = shops, onSelectShop, onSelectNpc, onSelectLocation, renderWorkspaceAction }) {
    const [expanded, setExpanded] = useState(false);
    const locationId = selectedLocation?.locationId ?? null;
    return (
        <MapNavigator rootKey={`place:${locationId}`} rootFrame={selectedLocation ? placeFrame(selectedLocation) : null}
                      rootLocationId={locationId} expanded={expanded} onExpand={setExpanded}
                      shops={shops} allShops={allShops} onSelectShop={onSelectShop} onSelectNpc={onSelectNpc}
                      onSelectLocation={onSelectLocation} renderWorkspaceAction={renderWorkspaceAction} />
    );
}

/**
 * Interior of a shop directly in the large map (shop page), starting at the given floor. onClose: the large map was
 * closed. locationId: place of the shop (the link search starts there); shops: shops of that place.
 */
export function ShopInteriorMap({ shopId, shopName, floorId, locationId, shops = NO_SHOPS, allShops = shops, onClose }) {
    return (
        <MapNavigator rootKey={`shop:${shopId}`} rootFrame={shopFrame(shopId, shopName, floorId)} rootLocationId={locationId}
                      workspaceOnly expanded onExpand={(open) => { if (!open) onClose(); }}
                      shops={shops} allShops={allShops} />
    );
}

/** Start map with the maps opened from it ("Zurück", "Weltkarte"). */
function MapNavigator({
    rootKey, rootFrame, rootLocationId, workspaceOnly = false, expanded, onExpand, shops, allShops, onSelectShop, onSelectNpc,
    onSelectLocation, renderWorkspaceAction,
}) {
    const worlds = useWorlds();
    const { data: locations } = useResource(getLocations, NO_LOCATIONS);
    // Loaded once here: the groups are the same on every map, a change of the map must not load them again.
    const filterGroups = useMapFilterGroups();
    const layerApi = useMapLayers();
    const { frame, nested, open, back, selectFloor } = useMapTrail(rootKey, rootFrame);
    const activeWorld = worlds?.worlds.find((world) => world.id === worlds.activeWorldId) ?? null;
    const [boardOpen, setBoardOpen] = useState(false);
    // The notice board belongs to a place; a battlemap and the world map have none.
    const boardPlace = frame?.kind === FRAME_KIND.PLACE && placeKindOf(frame.location) ? frame.location : null;

    const navigationBar = (
        <>
            {nested && <button type="button" onClick={back} title="Zur vorherigen Karte">← Zurück</button>}
            {activeWorld && frame?.kind !== FRAME_KIND.WORLD && (
                <button type="button" onClick={() => open(worldFrame(activeWorld))}
                        title={`Weltkarte von ${activeWorld.campaignName}`}>Weltkarte</button>
            )}
            {boardPlace && (
                <button type="button" onClick={() => setBoardOpen(true)} title="Ausgehängte Quests und Aufträge dieser Ortschaft">Anschlagsbrett</button>
            )}
        </>
    );

    return (
        <>
            {boardOpen && boardPlace && <NoticeBoardModal location={boardPlace} title={frame.title} onClose={() => setBoardOpen(false)} />}
            <MapFrame key={frameKey(frame)} frame={frame} nested={nested} rootLocationId={rootLocationId}
                      locations={Array.isArray(locations) ? locations : NO_LOCATIONS} navigationBar={navigationBar}
                      workspaceOnly={workspaceOnly} expanded={expanded} onExpand={onExpand} onOpen={open} onSelectFloor={selectFloor}
                      shops={shops} allShops={allShops} onSelectShop={onSelectShop} onSelectNpc={onSelectNpc}
                      onSelectLocation={onSelectLocation} filterGroups={filterGroups} layerApi={layerApi}
                      renderWorkspaceAction={renderWorkspaceAction} />
        </>
    );
}

/**
 * One map (place, world or shop interior) with its markers; a new frame starts with a new selection.
 * workspaceOnly: only the large map (without the small view), for example on the shop page.
 */
function MapFrame({
    frame, nested, rootLocationId, locations, navigationBar, workspaceOnly, expanded, onExpand, onOpen, onSelectFloor,
    shops, allShops, onSelectShop, onSelectNpc, onSelectLocation, filterGroups, layerApi, renderWorkspaceAction,
}) {
    const source = useMapSource(frame);
    const navigate = useNavigate();
    const markerApi = useMapMarkers(source.scope);
    const zoneApi = useMapZones(source.scope);
    const [selectedId, setSelectedId] = useState(null);
    const [selectedZoneId, setSelectedZoneId] = useState(null);
    // Zone being drawn or edited: { id?, name, color, opacity, points }; null: none.
    const [zoneDraft, setZoneDraft] = useState(null);
    const [mode, setMode] = useState(MODE.VIEW);
    const [draft, setDraft] = useState(null);
    const [placing, setPlacing] = useState(false);
    // Element highlighted from the list of the large map: { kind, id } (mapHighlight.js); null: none.
    const [highlight, setHighlight] = useState(null);
    // Every click on a list entry moves the map again, also to the same element after a pause.
    const focusCount = useRef(0);
    const [focusKey, setFocusKey] = useState(0);
    const [storedFilter, setFilter] = usePersistedState(FILTER_KEY);
    const [storedLabels, setShowLabels] = usePersistedState(LABELS_KEY);
    const [storedIconScale, setIconScale] = usePersistedState(ICON_SCALE_KEY);
    const [storedShowZones, setShowZones] = usePersistedState(ZONES_KEY);
    const showZones = storedShowZones ?? true;
    // Hidden layers, sub-groups, markers and zones of this map, per user in the database (adapter/mapVisibility.js).
    const viewState = useMapViewState(source.scope);
    const visibility = resolveVisibility(viewState.state, layerApi.layers);
    const hiddenLayers = visibility.layerKeys;
    const hiddenSymbols = viewState.state.hiddenSymbols;
    const changeLayer = (key) => viewState.change((state) => toggleLayerInViewState(state, key, layerApi.layers));
    const changeSymbol = (key) => viewState.change((state) => toggleViewState(state, 'hiddenSymbols', key));
    const changeMarkerShown = (markerId) => viewState.change((state) => toggleViewState(state, 'hiddenMarkers', markerId));
    const changeZoneShown = (zoneId) => viewState.change((state) => toggleViewState(state, 'hiddenZones', zoneId));
    const showAll = () => viewState.change(() => showAllViewState(layerApi.layers));
    const [drawnOverrides, setDrawnOverrides] = usePersistedState(DRAWN_LAYERS_KEY);
    const drawnPanelLayers = source.drawnGrid ? [...source.drawnLayers, GRID_LAYER] : source.drawnLayers;
    const drawnShown = (layer) => drawnLayerShown(drawnOverrides, source.drawnMapId, layer);
    const changeDrawnLayer = (layer) => setDrawnOverrides(toggleDrawnLayer(drawnOverrides, source.drawnMapId, layer));
    const overlays = source.drawnLayers.filter(drawnShown).map((layer) => ({ key: layer.key, src: layer.url }));
    const shownGrid = source.drawnGrid && drawnShown(GRID_LAYER) ? source.drawnGrid : null;
    // Etagen of the Map Maker map: a hidden level hides its layers and its markers.
    const levels = levelGroups(source.drawnLayers);
    const levelsHidden = hiddenLevels(drawnOverrides, source.drawnMapId, source.drawnLayers);
    const onShownLevel = (marker) => isOnShownLevel(marker, levelsHidden);
    const changeLevel = (group) => setDrawnOverrides(toggleLevel(drawnOverrides, source.drawnMapId, group));
    const filter = withFilterGroup({ ...MARKER_FILTER_ALL, ...storedFilter }, filterGroups.groups);
    // Only the choice is stored; the name and the symbols of the group come from the database.
    const changeFilter = (next) => setFilter({ kind: next.kind, flag: next.flag, groupId: next.groupId ?? null });
    const showLabels = storedLabels ?? true;

    // The highlight belongs to the large map: closing it ends the highlight.
    useEffect(() => {
        if (!expanded) setHighlight(null);
    }, [expanded]);

    // Escape ends the highlight (the large map itself does not close on Escape).
    useEffect(() => {
        if (!highlight) return undefined;
        const onKeyDown = (event) => { if (event.key === 'Escape') setHighlight(null); };
        document.addEventListener('keydown', onKeyDown);
        return () => document.removeEventListener('keydown', onKeyDown);
    }, [highlight]);

    const iconScale = storedIconScale ?? DEFAULT_ICON_SCALE;
    const title = frame?.title ?? '';
    // Shops and NPCs of the place help in the link search; on other maps the search starts at the selected place.
    const searchLocationId = frame?.kind === FRAME_KIND.PLACE ? frame.id : rootLocationId;

    const uploadLabels = UPLOAD_LABELS[frame?.kind ?? FRAME_KIND.PLACE];
    // A place with only the old file from public/Maps has no own map yet, so the button says "hochladen".
    const uploadLabel = source.hasUploadedImage ? uploadLabels.next : uploadLabels.first;
    // A place with a live Map Maker map changes its map there; an upload would stay hidden behind that map.
    const mapUpload = (label) => (source.drawnMapId != null
        ? (
            <button type="button" onClick={() => navigate(`/maps/${source.drawnMapId}`)}
                    title="Die Karte dieser Ortschaft stammt aus dem Map Maker">Im Map Maker öffnen</button>
        )
        : (
            <ImageUploadButton label={label} disabled={source.gallery.status.busy || frame == null}
                               onFiles={(files) => source.gallery.upload(files)} />
        ));
    // A live map without picture gets it when the Map Maker opens it once; a published interior from the render queue.
    const missingText = source.renderPending
        ? 'Interieur wird gerade fertig generiert, einen Moment bitte.'
        : source.drawnMapId != null ? 'Kartenbild fehlt, Karte einmal im Map Maker öffnen' : null;
    const uploadState = (
        <>
            <UploadProgress progress={source.gallery.progress} />
            {source.gallery.status.error && <p className="map-panel__error">{source.gallery.status.error}</p>}
        </>
    );

    if (!source.imagePath) {
        const empty = (
            <div className="map-panel__hint map-panel__empty">
                <span>{nested ? `${title}: ${missingText ?? 'keine Karte'}` : missingText ?? 'Keine Karte verfügbar'}</span>
                <div className="map-toolbar">
                    {navigationBar}
                    {frame != null && mapUpload(uploadLabels.first)}
                </div>
                <UploadProgress progress={source.gallery.progress} />
                {source.gallery.status.error && <span className="map-panel__error">{source.gallery.status.error}</span>}
            </div>
        );
        if (!workspaceOnly) return empty;
        return (
            <Modal onClose={() => onExpand(false)} contentClassName="map-workspace map-workspace--empty" lockBodyScroll>
                {!source.gallery.loaded && !source.gallery.status.error ? <Skeleton block label="Karte wird geladen …" /> : empty}
            </Modal>
        );
    }

    const selected = markerApi.markers.find((marker) => marker.id === selectedId) ?? null;
    const selectedZone = zoneApi.zones.find((zone) => zone.id === selectedZoneId) ?? null;
    const drawing = mode === MODE.DRAW_ZONE;
    // The zone in the form shows its new color and opacity at once; a new zone appears once it has its corners.
    const previewZone = mode === MODE.ZONE_FORM && zoneDraft?.points.length >= MIN_ZONE_POINTS ? zoneDraft : null;
    // Hidden layers, sub-groups and elements are not on the map; the zone in the form stays visible.
    const layerZones = zoneApi.zones.filter((zone) => isZoneShown(zone, visibility));
    const shownZones = previewZone
        ? [...layerZones.filter((zone) => zone.id !== previewZone.id), { ...previewZone, id: previewZone.id ?? DRAFT_ID }]
        : layerZones;
    const levelMarkers = markerApi.markers.filter(onShownLevel);
    const layerMarkers = levelMarkers.filter((marker) => isMarkerShown(marker, visibility));
    const visibleMarkers = filterMarkers(layerMarkers, filter);
    // The lists show hidden elements too (greyed, with their eye), so that they can be shown again; the filter applies.
    const markerTree = markerListTree(filterMarkers(levelMarkers, filter), layerApi.layers, visibility, groupMarkersBySymbol);
    const zoneTree = zoneListTree(zoneApi.zones, layerApi.layers, visibility);
    const hiddenText = hiddenSummary(visibility, markerApi.markers, zoneApi.zones);
    const layerCounts = countByLayer([...markerApi.markers, ...zoneApi.zones]);
    // A deleted layer leaves its markers and zones without layer, here as in the database.
    const layerPanelApi = {
        ...layerApi,
        remove: async (layer) => {
            const removed = await layerApi.remove(layer);
            if (removed) {
                markerApi.forgetLayer(layer.id);
                zoneApi.forgetLayer(layer.id);
            }
            return removed;
        },
    };
    const withDraft = (markers) => (draft ? [...markers, { ...draft, id: DRAFT_ID }] : markers);
    const shownMarkers = withDraft(visibleMarkers);
    const filtered = isFiltered(filter);
    // A highlighted element stays visible even if a layer, a filter or the zone switch hides it meanwhile.
    const highlightedMarker = highlight?.kind === HIGHLIGHT_KIND.MARKER ? highlightedItem(highlight, markerApi.markers, []) : null;
    const highlightedZone = highlight?.kind === HIGHLIGHT_KIND.ZONE ? highlightedItem(highlight, [], zoneApi.zones) : null;
    const workspaceMarkers = withHighlighted(visibleMarkers, highlightedMarker);
    const workspaceZones = withHighlighted(showZones ? shownZones : [], highlightedZone);
    const revealedName = workspaceMarkers.revealed ? highlightedMarker.label : workspaceZones.revealed ? highlightedZone.name : null;
    const highlightNotice = revealedName ? `„${revealedName}“ ${REVEALED_NOTICE}` : null;
    const highlightTarget = highlightBounds(highlight, markerApi.markers, zoneApi.zones);
    const focus = highlightTarget ? { key: focusKey, bounds: highlightTarget } : null;

    const cancel = () => {
        setDraft(null);
        setZoneDraft(null);
        setPlacing(false);
        setMode(MODE.VIEW);
    };

    const select = (marker) => {
        if (marker.id === DRAFT_ID || drawing) return;
        setSelectedZoneId(null);
        setSelectedId(marker.id);
        setMode(MODE.VIEW);
        setDraft(null);
        if (marker.shopId) onSelectShop?.(marker.shopId);
        if (marker.npcId) onSelectNpc?.(marker.npcId);
    };

    // Not while a form is open: the unsaved input would go with the frame.
    const openBehind = (marker) => {
        if (marker.id === DRAFT_ID || mode !== MODE.VIEW) return;
        const next = targetFrame(marker, locations);
        if (!next) return;
        // The page follows the map: a place becomes the selected place, a shop the selected shop.
        if (next.kind === FRAME_KIND.PLACE && onSelectLocation) {
            onSelectLocation(next.location);
            return;
        }
        if (next.kind === FRAME_KIND.SHOP) onSelectShop?.(marker.shopId);
        onOpen(next);
    };

    const selectFloor = (floorId) => {
        cancel();
        setSelectedId(null);
        setSelectedZoneId(null);
        onSelectFloor(floorId);
    };

    const selectZone = (zone) => {
        if (mode !== MODE.VIEW || zone.id === DRAFT_ID) return;
        setSelectedId(null);
        setSelectedZoneId(zone.id);
    };

    /** List entry: highlights the element; returns false if the entry was highlighted (then only the highlight ends). */
    const highlightFromList = (kind, id) => {
        const next = toggleHighlight(highlight, kind, id);
        setHighlight(next);
        if (!next) return false;
        focusCount.current += 1;
        setFocusKey(focusCount.current);
        return true;
    };

    const selectMarkerFromList = (marker) => {
        if (drawing) return;
        if (highlightFromList(HIGHLIGHT_KIND.MARKER, marker.id)) select(marker);
    };

    const selectZoneFromList = (zone) => {
        if (mode !== MODE.VIEW) return;
        if (highlightFromList(HIGHLIGHT_KIND.ZONE, zone.id)) selectZone(zone);
    };

    // A click on the map (marker, zone or empty place) ends the highlight.
    const endHighlight = () => setHighlight(null);
    const selectOnMap = (marker) => {
        endHighlight();
        select(marker);
    };
    const selectZoneOnMap = (zone) => {
        endHighlight();
        selectZone(zone);
    };

    /** existing: draws the form of this zone again; else a new zone. */
    const startZone = (existing) => {
        setDraft(null);
        setSelectedId(null);
        setZoneDraft({ ...(existing ?? NEW_ZONE), points: [] });
        setMode(MODE.DRAW_ZONE);
        setPlacing(true);
        onExpand(true);
    };

    const finishZone = () => {
        setPlacing(false);
        setMode(MODE.ZONE_FORM);
    };

    const changeZoneDraft = (fields) => setZoneDraft((current) => ({ ...current, ...fields }));

    const saveZone = async (fields) => {
        const zone = { ...zoneDraft, ...fields };
        const saved = zone.id ? await zoneApi.update(zone) : await zoneApi.create(zone);
        if (!saved) return;
        setZoneDraft(null);
        setSelectedZoneId(saved.id);
        setMode(MODE.VIEW);
    };

    const removeZone = async (zone) => {
        if (await zoneApi.remove(zone)) setSelectedZoneId(null);
    };

    const place = (share) => {
        if (drawing) {
            setZoneDraft((current) => ({ ...current, points: [...current.points, share] }));
            return;
        }
        setPlacing(false);
        setDraft({
            ...share, label: '', flag: null, shopId: null, npcId: null, notes: '', layerId: null,
            level: defaultMarkerLevel(drawnOverrides, source.drawnMapId, source.drawnLayers),
        });
        setMode(MODE.NEW);
        onExpand(true);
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

    const form = (marker, onSave) => (
        <MapMarkerForm marker={marker} locationId={searchLocationId} shops={shops} allShops={allShops}
                       locations={locations} layers={layerApi.layers} levels={levels} busy={markerApi.status.busy} onSave={onSave} onCancel={cancel} />
    );

    const panel = () => {
        if (drawing) {
            return (
                <ZoneDrawing points={zoneDraft.points} redraw={Boolean(zoneDraft.id)} onFinish={finishZone} onCancel={cancel}
                             onUndo={() => changeZoneDraft({ points: zoneDraft.points.slice(0, -1) })} />
            );
        }
        if (mode === MODE.ZONE_FORM && zoneDraft) {
            return (
                <ZoneForm zone={zoneDraft} layers={layerApi.layers} busy={zoneApi.status.busy}
                          onPreview={changeZoneDraft} onSave={saveZone} onCancel={cancel} />
            );
        }
        if (selectedZone) {
            return (
                <ZoneDetails zone={selectedZone} layers={layerApi.layers} onRedraw={() => startZone(selectedZone)} onRemove={() => removeZone(selectedZone)}
                             onEdit={() => { setZoneDraft({ ...selectedZone }); setMode(MODE.ZONE_FORM); }} />
            );
        }
        if (mode === MODE.NEW && draft) {
            return (
                <>
                    <h3>Neue Markierung</h3>
                    <p className="map-panel__hint">Die Markierung lässt sich auf der Karte noch verschieben.</p>
                    {form(draft, saveNew)}
                </>
            );
        }
        if (mode === MODE.EDIT && selected) {
            return (
                <>
                    <h3>Markierung bearbeiten</h3>
                    <p className="map-panel__hint">Zum Verschieben die Markierung auf der Karte ziehen.</p>
                    {form(selected, saveEdit)}
                </>
            );
        }
        if (selected) {
            return (
                <MapMarkerDetails marker={selected} onSelectShop={onSelectShop} onSelectNpc={onSelectNpc}
                                  onOpen={leadsToMap(selected) ? openBehind : undefined}
                                  onEdit={() => setMode(MODE.EDIT)} onRemove={() => remove(selected)} />
            );
        }
        return <p className="map-panel__hint">Eine Markierung in der Liste oder auf der Karte wählen, oder „+ Markierung“.</p>;
    };

    const placeButton = (
        <button type="button" aria-pressed={placing && !drawing} disabled={drawing || !source.scope} onClick={() => setPlacing((current) => !current)}
                title={source.scope ? 'Danach auf die Karte klicken' : NO_SCOPE_HINT}>{placing && !drawing ? 'Klick auf die Karte …' : '+ Markierung'}</button>
    );

    const zoneButton = (
        <button type="button" aria-pressed={drawing} disabled={mode !== MODE.VIEW || !source.scope} onClick={() => startZone(null)}
                title={source.scope ? 'Ein Gebiet als Vieleck zeichnen' : NO_SCOPE_HINT}>+ Gebiet</button>
    );

    const zonesToggle = (
        <button type="button" aria-pressed={showZones} onClick={() => setShowZones(!showZones)}
                title="Gebiete auf der Karte zeigen oder ausblenden">Gebiete</button>
    );

    const floorTabs = <FloorTabs floors={source.floors} floorId={source.floorId} onSelect={selectFloor} />;

    const mapView = (compact) => (
        <MapView src={source.imagePath} alt={`Karte: ${title}`} markers={shownMarkers}
                 selectedId={selectedId} placing={placing} compact={compact} showLabels={showLabels} iconScale={iconScale}
                 movableId={mode === MODE.NEW ? DRAFT_ID : mode === MODE.EDIT ? selectedId : null}
                 zones={shownZones} showZones={showZones || mode === MODE.ZONE_FORM} selectedZoneId={selectedZoneId}
                 zoneDraft={drawing ? zoneDraft.points : null} overlays={overlays} grid={shownGrid}
                 onPlace={place} onSelect={select} onMove={move} onOpen={openBehind} onSelectZone={selectZone} />
    );

    // Large map: as the small one, plus the element highlighted from the list (visible also on a hidden layer).
    const workspaceMapView = () => (
        <MapView src={source.imagePath} alt={`Karte: ${title}`} markers={withDraft(workspaceMarkers.items)}
                 selectedId={selectedId} placing={placing} showLabels={showLabels} iconScale={iconScale}
                 movableId={mode === MODE.NEW ? DRAFT_ID : mode === MODE.EDIT ? selectedId : null}
                 zones={mode === MODE.ZONE_FORM ? shownZones : workspaceZones.items} showZones selectedZoneId={selectedZoneId}
                 zoneDraft={drawing ? zoneDraft.points : null} overlays={overlays} grid={shownGrid}
                 highlightedId={highlightedMarker?.id ?? null} highlightedZoneId={highlightedZone?.id ?? null}
                 focus={focus} notice={highlightNotice}
                 onPlace={place} onSelect={selectOnMap} onMove={move} onOpen={openBehind} onSelectZone={selectZoneOnMap}
                 onMapClick={endHighlight} />
    );

    const workspace = expanded && (
        <Modal onClose={() => onExpand(false)} contentClassName="map-workspace" lockBodyScroll>
            <aside className="map-workspace__list">
                <DrawnLayerPanel layers={drawnPanelLayers} isShown={drawnShown} onToggle={changeDrawnLayer} levels={levels}
                                 isLevelShown={(group) => levelShown(drawnOverrides, source.drawnMapId, group)}
                                 onToggleLevel={changeLevel} markerCounts={markerCountsByLevel(markerApi.markers)} />
                <MapLayerPanel layerApi={layerPanelApi} hiddenKeys={hiddenLayers} counts={layerCounts} onToggle={changeLayer}
                               symbolGroups={symbolGroupsByLayer(markerApi.markers)} hiddenSymbolKeys={hiddenSymbols}
                               onToggleSymbol={changeSymbol} />
                <h3>Markierungen ({visibleMarkers.length}{visibleMarkers.length !== markerApi.markers.length ? ` von ${markerApi.markers.length}` : ''})</h3>
                <MapMarkerFilter markers={markerApi.markers} filter={filter} onChange={changeFilter}
                                 showLabels={showLabels} onToggleLabels={setShowLabels} filterGroups={filterGroups} />
                <MapMarkerList tree={markerTree} selectedId={selectedId} highlightedId={highlightedMarker?.id ?? null}
                               onSelect={selectMarkerFromList} onToggleLayer={changeLayer} onToggleSymbol={changeSymbol}
                               onToggleMarker={changeMarkerShown} />
                <MapZoneList tree={zoneTree} shownCount={layerZones.length} selectedZoneId={selectedZoneId}
                             highlightedZoneId={highlightedZone?.id ?? null} onSelect={selectZoneFromList}
                             onToggleLayer={changeLayer} onToggleZone={changeZoneShown} />
                {viewState.message && <p className="map-panel__error">{viewState.message}</p>}
            </aside>
            <div className="map-workspace__map">{workspaceMapView()}</div>
            <aside className="map-workspace__panel">
                <div className="map-workspace__head">
                    <h2>{title}</h2>
                    <button type="button" onClick={() => { cancel(); onExpand(false); }} title="Schliessen">✖</button>
                </div>
                <div className="map-toolbar">
                    {navigationBar}
                    {placeButton}
                    {zoneButton}
                    {zonesToggle}
                    {mapUpload(uploadLabel)}
                    {renderWorkspaceAction?.({ drawnMapId: source.drawnMapId ?? null, title })}
                </div>
                {floorTabs}
                {uploadState}
                {markerApi.status.message && <p className="map-panel__error">{markerApi.status.message}</p>}
                {zoneApi.status.message && <p className="map-panel__error">{zoneApi.status.message}</p>}
                {panel()}
            </aside>
        </Modal>
    );

    if (workspaceOnly) return workspace;

    return (
        <div className="location-map">
            <div className="map-toolbar">
                {navigationBar}
                {nested && <strong className="map-toolbar__title">{title}</strong>}
                {placeButton}
                <button type="button" onClick={() => onExpand(true)}>Grosse Karte</button>
                <button type="button" aria-pressed={showLabels} onClick={() => setShowLabels(!showLabels)}
                        title="Namen der Markierungen auf der Karte zeigen oder ausblenden">Namen</button>
                {zonesToggle}
                <select value={iconScale} aria-label="Grösse der Symbole" title="Grösse der Symbole auf der Karte"
                        onChange={(event) => setIconScale(Number(event.target.value))}>
                    {ICON_SCALES.map((scale) => <option key={scale.value} value={scale.value}>Symbole: {scale.label}</option>)}
                </select>
                {frame != null && !expanded && mapUpload(uploadLabel)}
                {filtered && (
                    <button type="button" className="map-toolbar__filter" onClick={() => changeFilter(MARKER_FILTER_ALL)}
                            title="Filter aufheben">Filter: {filterText(filter)} ✕</button>
                )}
                {hiddenText && (
                    <button type="button" className="map-toolbar__filter"
                            title="Alle Ebenen, Untergruppen und Elemente dieser Karte zeigen" onClick={showAll}>
                        Ausgeblendet: {hiddenText} ✕
                    </button>
                )}
            </div>
            {!expanded && uploadState}
            {!expanded && floorTabs}
            <div className="location-map__map">{!expanded && mapView(true)}</div>
            {selected && !expanded && (
                <div className="location-map__caption">
                    <strong>{selected.label}</strong>
                    <span>{linkText(selected)}</span>
                    <button type="button" onClick={() => onExpand(true)}>Details</button>
                </div>
            )}
            {selectedZone && !expanded && (
                <div className="location-map__caption">
                    <strong>{selectedZone.name}</strong>
                    <span>Gebiet</span>
                    <button type="button" onClick={() => onExpand(true)}>Details</button>
                </div>
            )}
            {markerApi.status.message && <p className="map-panel__error">{markerApi.status.message}</p>}
            {zoneApi.status.message && <p className="map-panel__error">{zoneApi.status.message}</p>}

            {workspace}
        </div>
    );
}
