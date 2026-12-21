package ch.Elodin.RealmQuill.slices.map.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.ForbiddenException;
import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.core.usecase.exception.VersionConflictException;
import ch.Elodin.RealmQuill.slices.map.entity.DrawnMap;
import ch.Elodin.RealmQuill.slices.map.entity.DrawnMapHeader;
import ch.Elodin.RealmQuill.slices.map.entity.MapDocumentRules;
import ch.Elodin.RealmQuill.slices.map.entity.MapStatus;
import ch.Elodin.RealmQuill.slices.map.entity.MapType;
import ch.Elodin.RealmQuill.slices.map.usecase.model.CreateMapRequest;
import ch.Elodin.RealmQuill.slices.map.usecase.model.DrawnMapDTO;
import ch.Elodin.RealmQuill.slices.map.usecase.model.DrawnMapSummaryDTO;
import ch.Elodin.RealmQuill.slices.map.usecase.model.MapPlaceDTO;
import ch.Elodin.RealmQuill.slices.map.usecase.model.PlaceMapDTO;
import ch.Elodin.RealmQuill.slices.map.usecase.model.PublicationOptions;
import ch.Elodin.RealmQuill.slices.map.usecase.model.PublishOutcome;
import ch.Elodin.RealmQuill.slices.map.usecase.model.PublishResultDTO;
import ch.Elodin.RealmQuill.slices.map.usecase.model.RenderLayerDTO;
import ch.Elodin.RealmQuill.slices.map.usecase.model.RenderLayerRequest;
import ch.Elodin.RealmQuill.slices.map.usecase.model.SavedVersionDTO;
import ch.Elodin.RealmQuill.slices.map.usecase.model.UpdateMapRequest;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Instant;
import java.util.Collection;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Maps of the Map Maker: list, create (wizard), autosave, edit a live map through a draft, publish, copy, delete.
 * Only drafts take a new document. A live map changes only by publishing its draft, so a half finished change
 * never reaches the players.
 */
public class DrawnMapInteractor {

    private static final String ENTITY_NAME = "Karte";
    private static final String COPY_SUFFIX = " (Kopie)";

    private final DrawnMapGateway gateway;
    private final MapOwnerProvider ownerProvider;
    private final MapPlaceDirectory placeDirectory;
    private final MapPublishListener publishListener;
    private final MapPreviewStore previewStore;
    private final MapRenders renders;
    private final Clock clock;
    private final long maxDocumentChars;

    public DrawnMapInteractor(DrawnMapGateway gateway, MapOwnerProvider ownerProvider, MapPlaceDirectory placeDirectory,
                              MapPublishListener publishListener, MapPreviewStore previewStore, MapRenders renders, Clock clock,
                              long maxDocumentChars) {
        this.gateway = gateway;
        this.ownerProvider = ownerProvider;
        this.placeDirectory = placeDirectory;
        this.publishListener = publishListener;
        this.previewStore = previewStore;
        this.renders = renders;
        this.clock = clock;
        this.maxDocumentChars = maxDocumentChars;
    }

    @Transactional(readOnly = true)
    public List<DrawnMapSummaryDTO> list() {
        final List<DrawnMapHeader> maps = gateway.findHeadersByOwner(ownerProvider.currentUserId());
        final Map<Long, Long> draftByLiveId = maps.stream().filter(map -> map.draftOfId() != null)
                .collect(Collectors.toMap(DrawnMapHeader::draftOfId, DrawnMapHeader::id, (first, second) -> first));
        final PlaceNames names = placeNames();
        final Set<Long> rendered = renders.mapsWithLayers(maps.stream().map(DrawnMapHeader::id).toList());
        return maps.stream()
                .map(map -> toSummary(map, draftByLiveId.get(map.id()), names, rendered.contains(map.id())))
                .toList();
    }

    @Transactional(readOnly = true)
    public DrawnMapDTO get(long id) {
        return toDto(ownMap(id));
    }

    @Transactional
    public DrawnMapDTO create(CreateMapRequest request) {
        MapDocumentRules.requireValid(request.document(), maxDocumentChars);
        final DrawnMap map = new DrawnMap();
        map.setOwnerId(ownerProvider.currentUserId());
        applyBasicData(map, request.name(), request.type(), request.placeId(), request.worldId());
        map.setStatus(MapStatus.DRAFT);
        map.setDocument(request.document());
        applySource(map, request.sourceMapId(), request.sourceElementId());
        final Instant now = clock.instant();
        map.setCreatedAt(now);
        map.setUpdatedAt(now);
        return toDto(gateway.save(map));
    }

    /**
     * A generated map remembers its source as the live map: a draft of a live map disappears when it is published,
     * the live map stays. The source must be an own map.
     */
    private void applySource(DrawnMap map, Long sourceMapId, String sourceElementId) {
        if (sourceMapId == null) {
            return;
        }
        if (sourceElementId == null || sourceElementId.isBlank() || sourceElementId.length() > DrawnMap.MAX_SOURCE_ELEMENT_ID_LENGTH) {
            throw new IllegalArgumentException("Das Element der Quellkarte fehlt oder ist zu lang.");
        }
        final DrawnMap source = ownMap(sourceMapId);
        map.setSourceMapId(source.getDraftOfId() != null ? source.getDraftOfId() : source.getId());
        map.setSourceElementId(sourceElementId);
    }

    /** Autosave of a draft. A stale version means another tab saved in between: the client reloads. */
    @Transactional
    public SavedVersionDTO saveDocument(long id, long version, Map<String, Object> document) {
        final DrawnMap map = ownMap(id);
        requireDraft(map);
        requireVersion(map, version);
        MapDocumentRules.requireValid(document, maxDocumentChars);
        map.setDocument(document);
        map.setUpdatedAt(clock.instant());
        final DrawnMap saved = gateway.save(map);
        return new SavedVersionDTO(saved.getVersion(), saved.getUpdatedAt());
    }

    @Transactional
    public DrawnMapSummaryDTO update(long id, UpdateMapRequest request) {
        ownMap(id);
        final DrawnMap checked = new DrawnMap();
        applyBasicData(checked, request.name(), request.type(), request.placeId(), request.worldId());
        gateway.saveBasicData(id, checked.getName(), checked.getType(), checked.getPlaceId(), checked.getWorldId(),
                clock.instant());
        final DrawnMap saved = gateway.findById(id).orElseThrow(() -> new NotFoundException("Karte", id));
        return toSummary(saved, openDraftIdOf(saved), placeNames(), !renders.mapsWithLayers(List.of(id)).isEmpty());
    }

    /** "Bearbeiten" on a live map: the open draft, or a new draft as copy of the live map. */
    @Transactional
    public DrawnMapDTO startEditing(long liveMapId) {
        final DrawnMap live = ownMap(liveMapId);
        if (live.isDraft()) {
            return toDto(live);
        }
        final Optional<DrawnMap> openDraft = gateway.findDraftOf(liveMapId);
        if (openDraft.isPresent()) {
            return toDto(openDraft.get());
        }
        final DrawnMap draft = copyOf(live, live.getName());
        draft.setDraftOfId(live.getId());
        // The draft of a generated interior still belongs to its town; a "Kopie" (duplicate) is an own map.
        draft.setSourceMapId(live.getSourceMapId());
        draft.setSourceElementId(live.getSourceElementId());
        draft.setPreviewKey(previewStore.copy(live.getPreviewKey()));
        return toDto(gateway.save(draft));
    }

    /** "Kopie" of any own map: a new, independent draft. */
    @Transactional
    public DrawnMapDTO duplicate(long id) {
        final DrawnMap source = ownMap(id);
        final DrawnMap copy = copyOf(source, copyName(source.getName()));
        copy.setPreviewKey(previewStore.copy(source.getPreviewKey()));
        return toDto(gateway.save(copy));
    }

    /**
     * Makes a draft live, in one transaction. A new map changes its status. A draft of a live map is copied into the
     * live map (its id stays, so links from shops and places stay valid) and then removed.
     */
    public DrawnMapDTO publish(long id, long version) {
        return publish(id, version, PublicationOptions.NONE).map();
    }

    /**
     * Makes a draft live and starts what the user chose for its building stamps (markers, shops, NPCs). The work
     * itself runs as background job; when the job cannot start (one runs for this map), the map stays a draft.
     */
    @Transactional
    public PublishResultDTO publish(long id, long version, PublicationOptions options) {
        final DrawnMap draft = ownMap(id);
        requireDraft(draft);
        requireVersion(draft, version);
        // Pictures first: deleting the draft would also delete its picture rows (ON DELETE CASCADE).
        renders.adopt(draft.getId(), draft.getDraftOfId() == null ? draft.getId() : draft.getDraftOfId(), version);
        final DrawnMap live = draft.getDraftOfId() == null ? draft : copyIntoLive(draft);
        live.setStatus(MapStatus.LIVE);
        final Instant now = clock.instant();
        live.setUpdatedAt(now);
        live.setPublishedAt(now);
        final DrawnMap saved = gateway.save(live);
        final PublishOutcome publication = publishListener.published(saved, options);
        return new PublishResultDTO(toDto(saved), publication.report(), publication.jobId());
    }

    /** Deletes a map; deleting a live map also deletes its open draft. */
    @Transactional
    public void delete(long id) {
        final DrawnMap map = ownMap(id);
        if (!map.isDraft()) {
            gateway.findDraftOf(id).ifPresent(this::deleteWithPreview);
        }
        deleteWithPreview(map);
    }

    @Transactional
    public void savePreview(long id, byte[] png) {
        final DrawnMap map = ownMap(id);
        final String oldKey = map.getPreviewKey();
        gateway.savePreviewKey(id, previewStore.store(png));
        previewStore.delete(oldKey);
    }

    /** Layer pictures of a live map (rendered again by the editor or the render queue); replaces the old pictures. */
    @Transactional
    public void saveRender(long id, List<RenderLayerRequest> layers, List<byte[]> pictures) {
        saveRender(id, null, layers, pictures);
    }

    /**
     * Layer pictures of a map; replaces the old pictures. A draft needs the version of its document: the editor renders
     * the draft right before publishing, and publishing moves the pictures to the live map (see MapRenders.adopt).
     */
    @Transactional
    public void saveRender(long id, Long version, List<RenderLayerRequest> layers, List<byte[]> pictures) {
        final DrawnMap map = ownMap(id);
        if (map.isDraft()) {
            if (version == null) {
                throw new IllegalArgumentException("Kartenbilder eines Entwurfs brauchen die Version des Entwurfs.");
            }
            requireVersion(map, version);
        }
        renders.replace(id, layers, pictures, map.isDraft() ? version : null);
    }

    /** Layer pictures of an own map (bottom first), e.g. for the export to a virtual tabletop. */
    @Transactional(readOnly = true)
    public List<RenderLayerDTO> renderedLayers(long id) {
        ownMap(id);
        return renders.layers(id);
    }

    @Transactional(readOnly = true)
    public MapRenders.Picture renderedLayer(long id, String layerKey) {
        ownMap(id);
        return renders.picture(id, layerKey);
    }

    /** Live map of the current user for a place (place map of the world slice). */
    @Transactional(readOnly = true)
    public Optional<PlaceMapDTO> liveMapOfPlace(long placeId) {
        return gateway.findLiveForPlace(ownerProvider.currentUserId(), placeId).map(this::toPlaceMap);
    }

    /** Live world map (type WORLD) of the current user for a world (world map of the world slice). */
    @Transactional(readOnly = true)
    public Optional<PlaceMapDTO> liveMapOfWorld(long worldId) {
        return gateway.findLiveForWorld(ownerProvider.currentUserId(), worldId).map(this::toPlaceMap);
    }

    /**
     * The world is deleted: every map of the current user bound to it or to one of its places goes, with preview and
     * layer pictures. Drafts go first; the database would delete them with their live map, and the later delete of
     * the draft would then miss its row.
     */
    @Transactional
    public void deleteAllOfWorld(long worldId, Collection<Long> placeIds) {
        final List<DrawnMap> worldMaps = gateway.findIdsOfWorld(ownerProvider.currentUserId(), worldId, placeIds).stream()
                .map(gateway::findById).flatMap(Optional::stream)
                .sorted(Comparator.comparing(DrawnMap::isDraft).reversed())
                .toList();
        worldMaps.forEach(this::deleteWithPreview);
    }

    @Transactional(readOnly = true)
    public byte[] preview(long id) {
        final DrawnMap map = ownMap(id);
        return previewStore.load(map.getPreviewKey()).orElseThrow(() -> new NotFoundException("Vorschau", id));
    }

    @Transactional(readOnly = true)
    public List<MapPlaceDTO> worlds() {
        return placeDirectory.worlds();
    }

    @Transactional(readOnly = true)
    public List<MapPlaceDTO> places(Long worldId) {
        return placeDirectory.places(worldId);
    }

    static String copyName(String name) {
        final String copy = name + COPY_SUFFIX;
        return copy.length() <= DrawnMap.MAX_NAME_LENGTH ? copy : name;
    }

    static String validName(String name) {
        final String trimmed = name == null ? "" : name.strip();
        if (trimmed.isEmpty()) {
            throw new IllegalArgumentException("Die Karte braucht einen Namen.");
        }
        if (trimmed.length() > DrawnMap.MAX_NAME_LENGTH) {
            throw new IllegalArgumentException("Der Name ist länger als " + DrawnMap.MAX_NAME_LENGTH + " Zeichen.");
        }
        return trimmed;
    }

    @SuppressWarnings("unchecked")
    static <T> T deepCopy(T value) {
        if (value instanceof Map<?, ?> map) {
            final Map<String, Object> copy = new HashMap<>();
            map.forEach((key, item) -> copy.put(String.valueOf(key), deepCopy(item)));
            return (T) copy;
        }
        if (value instanceof List<?> list) {
            return (T) list.stream().map(DrawnMapInteractor::deepCopy).collect(Collectors.toList());
        }
        return value;
    }

    private DrawnMap copyIntoLive(DrawnMap draft) {
        final DrawnMap live = ownMap(draft.getDraftOfId());
        live.setName(draft.getName());
        live.setType(draft.getType());
        live.setPlaceId(draft.getPlaceId());
        live.setWorldId(draft.getWorldId());
        live.setDocument(draft.getDocument());
        final String oldPreview = live.getPreviewKey();
        live.setPreviewKey(draft.getPreviewKey());
        draft.setPreviewKey(null);
        gateway.delete(draft);
        previewStore.delete(oldPreview);
        return live;
    }

    private void applyBasicData(DrawnMap map, String name, MapType type, Long placeId, Long worldId) {
        map.setName(validName(name));
        if (type == null) {
            throw new IllegalArgumentException("Die Karte braucht einen Kartentyp.");
        }
        map.setType(type);
        if (placeId != null && placeDirectory.place(placeId).isEmpty()) {
            throw new NotFoundException("Ortschaft", placeId);
        }
        if (worldId != null && placeDirectory.world(worldId).isEmpty()) {
            throw new NotFoundException("Welt", worldId);
        }
        map.setPlaceId(placeId);
        map.setWorldId(worldId);
    }

    private DrawnMap copyOf(DrawnMap source, String name) {
        final DrawnMap copy = new DrawnMap();
        copy.setOwnerId(source.getOwnerId());
        copy.setName(name);
        copy.setType(source.getType());
        copy.setStatus(MapStatus.DRAFT);
        copy.setPlaceId(source.getPlaceId());
        copy.setWorldId(source.getWorldId());
        // New map: the copy must not share the nested lists of the source document.
        copy.setDocument(deepCopy(source.getDocument()));
        final Instant now = clock.instant();
        copy.setCreatedAt(now);
        copy.setUpdatedAt(now);
        return copy;
    }

    private void deleteWithPreview(DrawnMap map) {
        final String previewKey = map.getPreviewKey();
        renders.delete(map.getId());
        gateway.delete(map);
        previewStore.delete(previewKey);
    }

    private DrawnMap ownMap(long id) {
        final DrawnMap map = gateway.findById(id).orElseThrow(() -> new NotFoundException(ENTITY_NAME, id));
        if (!Objects.equals(map.getOwnerId(), ownerProvider.currentUserId())) {
            throw new ForbiddenException("Diese Karte gehört einem anderen Benutzer.");
        }
        return map;
    }

    private static void requireDraft(DrawnMap map) {
        if (!map.isDraft()) {
            throw new IllegalArgumentException("Eine live Karte ändert sich nur über einen Entwurf. Bitte \"Bearbeiten\" wählen.");
        }
    }

    private static void requireVersion(DrawnMap map, long version) {
        if (map.getVersion() == null || map.getVersion() != version) {
            throw new VersionConflictException(ENTITY_NAME, map.getId(), map.getVersion());
        }
    }

    private Long openDraftIdOf(DrawnMap map) {
        return map.isDraft() ? null : gateway.findDraftOf(map.getId()).map(DrawnMap::getId).orElse(null);
    }

    private DrawnMapDTO toDto(DrawnMap map) {
        final boolean rendered = !renders.mapsWithLayers(List.of(map.getId())).isEmpty();
        return new DrawnMapDTO(toSummary(map, openDraftIdOf(map), placeNames(), rendered), map.getVersion(), map.getDocument());
    }

    private DrawnMapSummaryDTO toSummary(DrawnMap map, Long openDraftId, PlaceNames names, boolean rendered) {
        return toSummary(DrawnMapHeader.of(map), openDraftId, names, rendered);
    }

    private DrawnMapSummaryDTO toSummary(DrawnMapHeader map, Long openDraftId, PlaceNames names, boolean rendered) {
        return new DrawnMapSummaryDTO(map.id(), map.name(), map.type(), map.status(), map.draftOfId(),
                openDraftId, map.placeId(), names.place(map.placeId()), map.worldId(),
                names.world(map.worldId()), map.previewKey() != null, map.updatedAt(), map.publishedAt(),
                rendered, map.sourceMapId(), map.sourceElementId());
    }

    /** Live map as picture source of the world slice (place map, shop interior). */
    PlaceMapDTO toPlaceMap(DrawnMap map) {
        final Map<String, Object> document = map.getDocument();
        final Map<?, ?> size = document.get("size") instanceof Map<?, ?> value ? value : Map.of();
        return new PlaceMapDTO(map.getId(), map.getName(), map.getPublishedAt(), number(size.get("widthM")),
                number(size.get("heightM")), renders.layers(map.getId()), gridOf(document));
    }

    /** Settings of the first grid layer; the place map draws the grid itself (sharp at every zoom). */
    @SuppressWarnings("unchecked")
    private static Map<String, Object> gridOf(Map<String, Object> document) {
        if (!(document.get("layers") instanceof List<?> layers)) {
            return null;
        }
        return layers.stream()
                .filter(layer -> layer instanceof Map<?, ?> entry && "GRID".equals(entry.get("kind")) && entry.get("grid") instanceof Map<?, ?>)
                .map(layer -> (Map<String, Object>) ((Map<?, ?>) layer).get("grid"))
                .findFirst().orElse(null);
    }

    private static double number(Object value) {
        return value instanceof Number number ? number.doubleValue() : 0;
    }

    private PlaceNames placeNames() {
        return new PlaceNames(namesById(placeDirectory.places(null)), namesById(placeDirectory.worlds()));
    }

    private static Map<Long, String> namesById(List<MapPlaceDTO> entries) {
        return entries.stream().collect(Collectors.toMap(MapPlaceDTO::id, MapPlaceDTO::name, (first, second) -> first));
    }

    /** Names of places and worlds, loaded once per request. */
    private record PlaceNames(Map<Long, String> places, Map<Long, String> worlds) {
        String place(Long id) {
            return id == null ? null : places.get(id);
        }

        String world(Long id) {
            return id == null ? null : worlds.get(id);
        }
    }
}
