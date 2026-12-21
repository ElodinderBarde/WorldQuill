package ch.Elodin.RealmQuill.slices.map.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.ForbiddenException;
import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.core.usecase.exception.VersionConflictException;
import ch.Elodin.RealmQuill.slices.map.entity.DrawnMap;
import ch.Elodin.RealmQuill.slices.map.entity.MapStatus;
import ch.Elodin.RealmQuill.slices.map.entity.MapType;
import ch.Elodin.RealmQuill.slices.map.entity.PublicationLink;
import ch.Elodin.RealmQuill.slices.map.framework.stub.SampleMapPlaceDirectory;
import ch.Elodin.RealmQuill.slices.map.usecase.model.CreateMapRequest;
import ch.Elodin.RealmQuill.slices.map.usecase.model.DrawnMapDTO;
import ch.Elodin.RealmQuill.slices.map.usecase.model.DrawnMapSummaryDTO;
import ch.Elodin.RealmQuill.slices.map.usecase.model.SavedVersionDTO;
import ch.Elodin.RealmQuill.slices.map.usecase.model.PublicationReportDTO;
import ch.Elodin.RealmQuill.slices.map.usecase.model.PublishOutcome;
import ch.Elodin.RealmQuill.slices.map.usecase.model.RenderLayerDTO;
import ch.Elodin.RealmQuill.slices.map.usecase.model.RenderLayerRequest;
import ch.Elodin.RealmQuill.slices.map.usecase.model.UpdateMapRequest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class DrawnMapInteractorTest {

    private static final long USER = 1L;
    private static final long OTHER_USER = 2L;
    private static final long PLACE_KALTENBACH = 11L;
    private static final long MAX_CHARS = 100_000;
    private static final byte[] PNG = {(byte) 0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A, 1, 2, 3};
    private static final byte[] JPEG = {(byte) 0xFF, (byte) 0xD8, (byte) 0xFF, (byte) 0xE0, 1, 2, 3};

    private final InMemoryDrawnMapGateway gateway = new InMemoryDrawnMapGateway();
    private final InMemoryMapFileStorage storage = new InMemoryMapFileStorage();
    private final List<DrawnMap> published = new ArrayList<>();
    private long currentUser = USER;
    private DrawnMapInteractor interactor;

    @BeforeEach
    void setUp() {
        interactor = new DrawnMapInteractor(gateway, () -> currentUser, new SampleMapPlaceDirectory(), (map, options) -> {
            published.add(map);
            return PublishOutcome.done(PublicationReportDTO.EMPTY);
        },
                new MapPreviewStore(storage), new MapRenders(new InMemoryMapRenderGateway(), new MapRenderStore(storage)), Clock.fixed(Instant.parse("2026-12-10T10:00:00Z"), ZoneOffset.UTC),
                MAX_CHARS);
    }

    @Test
    void createMakesADraftWithTheDocument() {
        final DrawnMapDTO map = create("  Kaltenbach  ");

        assertThat(map.summary().status()).isEqualTo(MapStatus.DRAFT);
        assertThat(map.summary().name()).isEqualTo("Kaltenbach");
        assertThat(map.summary().placeName()).isEqualTo("Kaltenbach");
        assertThat(map.document()).containsEntry("schemaVersion", 1);
    }

    @Test
    void createRefusesUnknownPlaceAndEmptyName() {
        assertThatThrownBy(() -> interactor.create(new CreateMapRequest("A", MapType.VILLAGE, 999L, null, document("a"))))
                .isInstanceOf(NotFoundException.class);
        assertThatThrownBy(() -> interactor.create(new CreateMapRequest(" ", MapType.VILLAGE, null, null, document("a"))))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void generatedMapRemembersTheLiveMapAsSource() {
        final DrawnMapDTO town = publishedMap();
        final DrawnMapDTO townDraft = interactor.startEditing(town.summary().id());

        final DrawnMapDTO interior = interactor.create(new CreateMapRequest("Schmiede innen", MapType.INTERIOR, PLACE_KALTENBACH,
                null, document("innen"), townDraft.summary().id(), "el-7"));

        assertThat(interior.summary().sourceMapId()).isEqualTo(town.summary().id());
        assertThat(interior.summary().sourceElementId()).isEqualTo("el-7");
        assertThat(interactor.duplicate(interior.summary().id()).summary().sourceMapId()).isNull();
        assertThatThrownBy(() -> interactor.create(new CreateMapRequest("X", MapType.INTERIOR, null, null, document("x"),
                town.summary().id(), " "))).isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void aLiveInteriorBelongsToTheShopOfItsBuildingAndIsNeverThePlaceMap() {
        final DrawnMapDTO town = publishedMap();
        final DrawnMapDTO interior = interactor.create(new CreateMapRequest("Schmiede (Innen)", MapType.INTERIOR, PLACE_KALTENBACH,
                null, document("innen"), town.summary().id(), "el-7"));
        final List<PublicationLink> links = new ArrayList<>();
        final PublicationLink smithy = new PublicationLink(town.summary().id(), "el-7");
        smithy.setShopId(42);
        links.add(smithy);
        final ShopInteriors shopInteriors = new ShopInteriors(gateway, linksOf(links), () -> currentUser, interactor);

        assertThat(shopInteriors.liveInteriorOfShop(42)).isEmpty();
        interactor.publish(interior.summary().id(), interior.version());

        assertThat(shopInteriors.liveInteriorOfShop(42)).hasValueSatisfying(map -> assertThat(map.id()).isEqualTo(interior.summary().id()));
        assertThat(shopInteriors.liveInteriorOfShop(43)).isEmpty();
        assertThat(interactor.liveMapOfPlace(PLACE_KALTENBACH)).hasValueSatisfying(map -> assertThat(map.id()).isEqualTo(town.summary().id()));
        currentUser = OTHER_USER;
        assertThat(shopInteriors.liveInteriorOfShop(42)).isEmpty();
    }

    @Test
    void saveDocumentNeedsTheCurrentVersion() {
        final DrawnMapDTO map = create("Dorf");

        final SavedVersionDTO saved = interactor.saveDocument(map.summary().id(), map.version(), document("neu"));

        assertThat(saved.version()).isEqualTo(map.version() + 1);
        assertThatThrownBy(() -> interactor.saveDocument(map.summary().id(), map.version(), document("alt")))
                .isInstanceOf(VersionConflictException.class);
    }

    @Test
    void publishOfANewDraftMakesItLive() {
        final DrawnMapDTO map = create("Dorf");

        final DrawnMapDTO live = interactor.publish(map.summary().id(), map.version());

        assertThat(live.summary().id()).isEqualTo(map.summary().id());
        assertThat(live.summary().status()).isEqualTo(MapStatus.LIVE);
        assertThat(live.summary().publishedAt()).isNotNull();
        assertThat(published).hasSize(1);
    }

    @Test
    void liveMapTakesNoDocument() {
        final DrawnMapDTO live = publishedMap();

        assertThatThrownBy(() -> interactor.saveDocument(live.summary().id(), live.version(), document("x")))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void editingALiveMapCreatesOneDraftAndPublishingCopiesIntoTheLiveMap() {
        final DrawnMapDTO live = publishedMap();
        final long liveId = live.summary().id();

        final DrawnMapDTO draft = interactor.startEditing(liveId);
        final DrawnMapDTO sameDraft = interactor.startEditing(liveId);
        final SavedVersionDTO saved = interactor.saveDocument(draft.summary().id(), draft.version(), document("geaendert"));
        final DrawnMapDTO republished = interactor.publish(draft.summary().id(), saved.version());

        assertThat(sameDraft.summary().id()).isEqualTo(draft.summary().id());
        assertThat(draft.summary().draftOfId()).isEqualTo(liveId);
        assertThat(republished.summary().id()).isEqualTo(liveId);
        assertThat(republished.document()).containsEntry("marker", "geaendert");
        assertThat(gateway.findById(draft.summary().id())).isEmpty();
        assertThat(gateway.size()).isEqualTo(1);
    }

    @Test
    void draftDoesNotShareTheDocumentWithTheLiveMap() {
        final DrawnMapDTO live = publishedMap();
        final DrawnMapDTO draft = interactor.startEditing(live.summary().id());

        @SuppressWarnings("unchecked")
        final List<Object> draftLayers = (List<Object>) draft.document().get("layers");
        draftLayers.add(Map.of("id", "neu"));

        assertThat((List<?>) interactor.get(live.summary().id()).document().get("layers")).isEmpty();
    }

    @Test
    void listShowsTheOpenDraftOfALiveMap() {
        final DrawnMapDTO live = publishedMap();
        final DrawnMapDTO draft = interactor.startEditing(live.summary().id());

        final DrawnMapSummaryDTO liveLine = interactor.list().stream()
                .filter(line -> line.id() == live.summary().id()).findFirst().orElseThrow();

        assertThat(liveLine.openDraftId()).isEqualTo(draft.summary().id());
    }

    @Test
    void deletingALiveMapDeletesItsDraftAndPreviews() {
        final DrawnMapDTO live = publishedMap();
        interactor.savePreview(live.summary().id(), PNG);
        interactor.startEditing(live.summary().id());

        interactor.delete(live.summary().id());

        assertThat(gateway.size()).isZero();
        assertThat(storage.size()).isZero();
    }

    @Test
    void otherUsersCannotReadTheMap() {
        final DrawnMapDTO map = create("Geheim");
        currentUser = OTHER_USER;

        assertThatThrownBy(() -> interactor.get(map.summary().id())).isInstanceOf(ForbiddenException.class);
        assertThat(interactor.list()).isEmpty();
    }

    @Test
    void previewMustBeAPng() {
        final DrawnMapDTO map = create("Dorf");

        assertThatThrownBy(() -> interactor.savePreview(map.summary().id(), new byte[]{1, 2, 3}))
                .isInstanceOf(IllegalArgumentException.class);
        interactor.savePreview(map.summary().id(), PNG);
        assertThat(interactor.preview(map.summary().id())).isEqualTo(PNG);
    }

    @Test
    void replacedPreviewRemovesTheOldFile() {
        final DrawnMapDTO map = create("Dorf");
        interactor.savePreview(map.summary().id(), PNG);
        interactor.savePreview(map.summary().id(), PNG);

        assertThat(storage.size()).isEqualTo(1);
    }

    @Test
    void previewAndBasicDataDoNotBlockTheAutosave() {
        final DrawnMapDTO map = create("Dorf");
        final long id = map.summary().id();

        interactor.savePreview(id, PNG);
        interactor.update(id, new UpdateMapRequest("Neuer Name", MapType.CITY, null, null));

        assertThat(interactor.get(id).version()).isEqualTo(map.version());
        assertThat(interactor.get(id).summary().name()).isEqualTo("Neuer Name");
        assertThat(interactor.saveDocument(id, map.version(), map.document()).version()).isEqualTo(map.version() + 1);
    }

    @Test
    void duplicateCreatesAnIndependentDraft() {
        final DrawnMapDTO live = publishedMap();

        final DrawnMapDTO copy = interactor.duplicate(live.summary().id());

        assertThat(copy.summary().status()).isEqualTo(MapStatus.DRAFT);
        assertThat(copy.summary().draftOfId()).isNull();
        assertThat(copy.summary().name()).isEqualTo("Dorf (Kopie)");
    }

    @Test
    void updateChangesNameAndRemovesBinding() {
        final DrawnMapDTO map = create("Dorf");

        final DrawnMapSummaryDTO updated = interactor.update(map.summary().id(),
                new UpdateMapRequest("Neues Dorf", MapType.CITY, null, 1L));

        assertThat(updated.name()).isEqualTo("Neues Dorf");
        assertThat(updated.type()).isEqualTo(MapType.CITY);
        assertThat(updated.placeId()).isNull();
        assertThat(updated.worldName()).isEqualTo("Testwelt Aurelia");
    }

    @Test
    void theLiveWorldMapOfAWorldIsItsWorldMap() {
        final long world = 1L;
        final DrawnMapDTO worldMap = interactor.create(new CreateMapRequest("Aurelia", MapType.WORLD, null, world, document("welt")));
        interactor.create(new CreateMapRequest("Stadt ohne Ort", MapType.CITY, null, world, document("stadt")));
        assertThat(interactor.liveMapOfWorld(world)).isEmpty();

        final long liveId = interactor.publish(worldMap.summary().id(), worldMap.version()).summary().id();

        assertThat(interactor.liveMapOfWorld(world)).hasValueSatisfying(map -> assertThat(map.id()).isEqualTo(liveId));
        assertThat(interactor.liveMapOfWorld(2L)).isEmpty();
        currentUser = OTHER_USER;
        assertThat(interactor.liveMapOfWorld(world)).isEmpty();
    }

    @Test
    void deleteAllOfWorldTakesTheMapsOfTheWorldAndOfItsPlacesWithTheirDrafts() {
        final DrawnMapDTO town = publishedMap();
        interactor.startEditing(town.summary().id());
        interactor.create(new CreateMapRequest("Aurelia", MapType.WORLD, null, 1L, document("welt")));
        final DrawnMapDTO otherWorld = interactor.create(new CreateMapRequest("Eisenfels", MapType.VILLAGE, 21L, null, document("x")));
        final DrawnMapDTO withoutWorld = interactor.create(new CreateMapRequest("Skizze", MapType.CAVE, null, null, document("y")));

        interactor.deleteAllOfWorld(1L, List.of(PLACE_KALTENBACH));

        assertThat(interactor.list()).extracting(DrawnMapSummaryDTO::id)
                .containsExactlyInAnyOrder(otherWorld.summary().id(), withoutWorld.summary().id());
    }

    @Test
    void renderBelongsToTheLiveMapOfThePlace() {
        final DrawnMapDTO draft = create("Dorf");
        assertThatThrownBy(() -> interactor.saveRender(draft.summary().id(), layers("background"), List.of(JPEG)))
                .isInstanceOf(IllegalArgumentException.class);
        final long liveId = interactor.publish(draft.summary().id(), draft.version()).summary().id();

        interactor.saveRender(liveId, layers("background", "objekte"), List.of(JPEG, PNG));

        assertThat(interactor.liveMapOfPlace(PLACE_KALTENBACH)).hasValueSatisfying(map -> {
            assertThat(map.id()).isEqualTo(liveId);
            assertThat(map.layers()).extracting(RenderLayerDTO::key).containsExactly("background", "objekte");
        });
        assertThat(interactor.renderedLayer(liveId, "background").contentType()).isEqualTo("image/jpeg");
        assertThat(interactor.renderedLayer(liveId, "objekte").content()).isEqualTo(PNG);
        assertThat(interactor.get(liveId).summary().hasRender()).isTrue();
        currentUser = OTHER_USER;
        assertThat(interactor.liveMapOfPlace(PLACE_KALTENBACH)).isEmpty();
    }

    @Test
    void renderNeedsOnePictureOfAKnownFormatPerLayer() {
        final long liveId = publishedMap().summary().id();

        assertThatThrownBy(() -> interactor.saveRender(liveId, layers("a"), List.of(new byte[]{1, 2, 3})))
                .isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> interactor.saveRender(liveId, layers("a", "b"), List.of(PNG)))
                .isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> interactor.saveRender(liveId, layers("../x"), List.of(PNG)))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void newRenderAndPublishingAChangeRemoveTheOldPictures() {
        final long liveId = publishedMap().summary().id();
        interactor.saveRender(liveId, layers("background"), List.of(JPEG));
        interactor.saveRender(liveId, layers("background", "objekte"), List.of(JPEG, PNG));
        assertThat(storage.size()).isEqualTo(2);
        final DrawnMapDTO draft = interactor.startEditing(liveId);

        interactor.publish(draft.summary().id(), draft.version());

        assertThat(interactor.liveMapOfPlace(PLACE_KALTENBACH)).hasValueSatisfying(map -> assertThat(map.layers()).isEmpty());
        assertThat(storage.size()).isZero();
    }

    @Test
    void picturesRenderedForTheDraftBecomeThePicturesOfTheLiveMapWhenPublished() {
        final long liveId = publishedMap().summary().id();
        interactor.saveRender(liveId, layers("background"), List.of(JPEG));
        final DrawnMapDTO draft = interactor.startEditing(liveId);

        interactor.saveRender(draft.summary().id(), draft.version(), layers("background", "objekte"), List.of(PNG, PNG));
        assertThat(interactor.liveMapOfPlace(PLACE_KALTENBACH)).hasValueSatisfying(map ->
                assertThat(map.layers()).extracting(RenderLayerDTO::key).containsExactly("background"));
        interactor.publish(draft.summary().id(), draft.version());

        assertThat(interactor.liveMapOfPlace(PLACE_KALTENBACH)).hasValueSatisfying(map ->
                assertThat(map.layers()).extracting(RenderLayerDTO::key).containsExactly("background", "objekte"));
        assertThat(interactor.renderedLayer(liveId, "background").content()).isEqualTo(PNG);
        assertThat(interactor.get(liveId).summary().hasRender()).isTrue();
        assertThat(storage.size()).isEqualTo(2);
    }

    @Test
    void aNewMapKeepsThePicturesRenderedBeforePublishing() {
        final DrawnMapDTO draft = create("Dorf");
        interactor.saveRender(draft.summary().id(), draft.version(), layers("background"), List.of(PNG));

        final long liveId = interactor.publish(draft.summary().id(), draft.version()).summary().id();

        assertThat(interactor.renderedLayer(liveId, "background").content()).isEqualTo(PNG);
        assertThat(storage.size()).isEqualTo(1);
    }

    @Test
    void picturesOfAnOlderDraftVersionAreDroppedWhenPublished() {
        final long liveId = publishedMap().summary().id();
        final DrawnMapDTO draft = interactor.startEditing(liveId);
        final long draftId = draft.summary().id();
        interactor.saveRender(draftId, draft.version(), layers("background"), List.of(PNG));
        final SavedVersionDTO saved = interactor.saveDocument(draftId, draft.version(), document("weiter gezeichnet"));

        interactor.publish(draftId, saved.version());

        assertThat(interactor.liveMapOfPlace(PLACE_KALTENBACH)).hasValueSatisfying(map -> assertThat(map.layers()).isEmpty());
        assertThat(storage.size()).isZero();
    }

    @Test
    void picturesOfADraftNeedItsCurrentVersion() {
        final DrawnMapDTO draft = create("Dorf");
        final long draftId = draft.summary().id();

        assertThatThrownBy(() -> interactor.saveRender(draftId, null, layers("background"), List.of(PNG)))
                .isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> interactor.saveRender(draftId, draft.version() + 1, layers("background"), List.of(PNG)))
                .isInstanceOf(VersionConflictException.class);
    }

    private static List<RenderLayerRequest> layers(String... keys) {
        return java.util.Arrays.stream(keys).map(key -> new RenderLayerRequest(key, key, "OBJECTS", 0, false)).toList();
    }

    private static PublicationLinkGateway linksOf(List<PublicationLink> links) {
        return new PublicationLinkGateway() {
            @Override
            public List<PublicationLink> findByMap(long mapId) {
                return links.stream().filter(link -> link.getMapId() == mapId).toList();
            }

            @Override
            public List<PublicationLink> findByShop(int shopId) {
                return links.stream().filter(link -> link.getShopId() != null && link.getShopId() == shopId).toList();
            }

            @Override
            public PublicationLink save(PublicationLink link) {
                links.add(link);
                return link;
            }

            @Override
            public void delete(PublicationLink link) {
                links.remove(link);
            }
        };
    }

    private DrawnMapDTO publishedMap() {
        final DrawnMapDTO map = create("Dorf");
        return interactor.publish(map.summary().id(), map.version());
    }

    private DrawnMapDTO create(String name) {
        return interactor.create(new CreateMapRequest(name, MapType.VILLAGE, PLACE_KALTENBACH, null, document("start")));
    }

    private static Map<String, Object> document(String marker) {
        final Map<String, Object> document = new HashMap<>();
        document.put("schemaVersion", 1);
        document.put("layers", new ArrayList<>());
        document.put("marker", marker);
        return document;
    }
}
