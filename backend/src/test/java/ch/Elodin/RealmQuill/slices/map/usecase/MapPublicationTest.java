package ch.Elodin.RealmQuill.slices.map.usecase;

import ch.Elodin.RealmQuill.slices.map.entity.DrawnMap;
import ch.Elodin.RealmQuill.slices.map.entity.PublicationLink;
import ch.Elodin.RealmQuill.slices.map.framework.stub.SampleMapPlaceDirectory;
import ch.Elodin.RealmQuill.slices.map.usecase.model.BuildingAssetDTO;
import ch.Elodin.RealmQuill.slices.map.usecase.model.MarkerDraft;
import ch.Elodin.RealmQuill.slices.map.usecase.model.PublicationOptions;
import ch.Elodin.RealmQuill.slices.map.usecase.model.PublicationReportDTO;
import ch.Elodin.RealmQuill.slices.map.usecase.model.ShopTypeOption;
import ch.Elodin.RealmQuill.slices.map.usecase.model.StaffPosition;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;

class MapPublicationTest {

    private static final long MAP_ID = 5L;
    private static final long PLACE_KALTENBACH = 11L;
    private static final long TAVERN_ASSET = 100L;
    private static final long CHURCH_ASSET = 101L;
    private static final long HOUSE_ASSET = 102L;
    private static final PublicationOptions ALL = new PublicationOptions(true, true, true);
    private static final long TAVERN_TYPE = 7L;
    private static final ShopTypeOption TAVERN = new ShopTypeOption(TAVERN_TYPE, "Taverne", List.of(new StaffPosition(20, "Wirt"),
            new StaffPosition(21, "Schankmagd"), new StaffPosition(22, "Koch"), new StaffPosition(23, "Stallbursche")));

    private final Map<Integer, MarkerDraft> markers = new HashMap<>();
    private final Map<Integer, String> shops = new HashMap<>();
    private final List<String> hired = new ArrayList<>();
    private final List<Integer> hiredPositionIds = new ArrayList<>();
    private final Set<Integer> shopsWithStaff = new HashSet<>();
    private List<StaffPosition> globalPositions = List.of(new StaffPosition(30, "Inhaber"), new StaffPosition(31, "Verkäufer"),
            new StaffPosition(32, "Lehrling"));
    private List<ShopTypeOption> shopTypes = List.of(TAVERN);
    private final Map<String, PublicationLink> links = new HashMap<>();
    private MapPublication publication;
    private int nextId = 1;
    private int hireCalls;

    @BeforeEach
    void setUp() {
        final BuildingAssets assets = ids -> Map.of(
                TAVERN_ASSET, new BuildingAssetDTO("Taverne", "taverne"),
                CHURCH_ASSET, new BuildingAssetDTO("Kirche", "kirche"));
        final PlaceMarkers placeMarkers = new PlaceMarkers() {
            @Override
            public int create(long placeId, MarkerDraft marker) {
                markers.put(nextId, marker);
                return nextId++;
            }

            @Override
            public boolean move(int markerId, MarkerDraft marker) {
                return markers.computeIfPresent(markerId, (id, old) -> marker) != null;
            }

            @Override
            public void delete(int markerId) {
                markers.remove(markerId);
            }
        };
        final PlaceShops placeShops = new PlaceShops() {
            @Override
            public List<ShopTypeOption> shopTypes() {
                return shopTypes;
            }

            @Override
            public Optional<String> name(int shopId) {
                return Optional.ofNullable(shops.get(shopId));
            }

            @Override
            public String newName(long shopTypeId, Long worldId, Set<String> reserved) {
                return "Zum Krug " + (reserved.size() + 1);
            }

            @Override
            public int create(long placeId, Long worldId, long shopTypeId, String name) {
                shops.put(nextId, name);
                return nextId++;
            }

            @Override
            public boolean hasStaff(int shopId) {
                return shopsWithStaff.contains(shopId);
            }

            @Override
            public List<StaffPosition> globalPositions(List<String> names) {
                return globalPositions.stream().filter(position -> names.contains(position.name())).toList();
            }
        };
        final ShopStaff staff = (orders, worldId, note) -> {
            ++hireCalls;
            orders.forEach(order -> shopsWithStaff.add(order.shopId()));
            orders.forEach(order -> order.positions().forEach(position -> {
                hired.add(position.name());
                hiredPositionIds.add(position.id());
            }));
            return orders.stream().mapToInt(order -> order.positions().size()).sum();
        };
        final PublicationLinkGateway linkGateway = new PublicationLinkGateway() {
            @Override
            public List<PublicationLink> findByMap(long mapId) {
                return List.copyOf(links.values());
            }

            @Override
            public PublicationLink save(PublicationLink link) {
                links.put(link.getElementId(), link);
                return link;
            }

            @Override
            public void delete(PublicationLink link) {
                links.remove(link.getElementId());
            }
        };
        publication = new MapPublication(assets, placeMarkers, placeShops, staff, linkGateway, new SampleMapPlaceDirectory());
    }

    @Test
    void createsMarkersShopsAndStaffForBuildingStamps() {
        final PublicationReportDTO report = publication.published(map(stamp("t1", TAVERN_ASSET, 50, 20), stamp("k1", CHURCH_ASSET, 10, 10),
                stamp("h1", HOUSE_ASSET, 30, 30)), ALL);

        assertThat(report.markersCreated()).isEqualTo(2);
        assertThat(report.shopsCreated()).isEqualTo(1);
        assertThat(report.npcsCreated()).isEqualTo(MapPublication.MAX_STAFF_PER_SHOP);
        assertThat(hired).containsExactly("Wirt", "Schankmagd", "Koch");
        assertThat(hiredPositionIds).containsExactly(20, 21, 22);
        final MarkerDraft tavern = markers.get(links.get("t1").getMarkerId());
        assertThat(tavern.x()).isEqualTo(0.5);
        assertThat(tavern.y()).isEqualTo(0.4);
        assertThat(tavern.label()).isEqualTo("Zum Krug 1");
        assertThat(tavern.shopId()).isEqualTo(links.get("t1").getShopId());
        assertThat(markers.get(links.get("k1").getMarkerId()).label()).isEqualTo("Kirche");
    }

    @Test
    void staffOfAllNewShopsIsHiredInOneBatch() {
        final PublicationReportDTO report = publication.published(map(stamp("t1", TAVERN_ASSET, 50, 20),
                stamp("t2", TAVERN_ASSET, 70, 20)), ALL);

        assertThat(report.shopsCreated()).isEqualTo(2);
        assertThat(report.npcsCreated()).isEqualTo(2 * MapPublication.MAX_STAFF_PER_SHOP);
        assertThat(hireCalls).isEqualTo(1);
        assertThat(links.get("t1").isStaffed()).isTrue();
        assertThat(links.get("t2").isStaffed()).isTrue();
    }

    @Test
    void inPiecesTheRunCountsLikeTheWholePublication() {
        final MapPublication.PublicationRun run = publication.start(map(stamp("t1", TAVERN_ASSET, 50, 20),
                stamp("t2", TAVERN_ASSET, 70, 20), stamp("k1", CHURCH_ASSET, 10, 10)), ALL);

        assertThat(run.total()).isEqualTo(3);
        run.publishNext(1);
        assertThat(run.done()).isEqualTo(1);
        run.publishNext(1);
        run.publishNext(1);
        final PublicationReportDTO report = run.finish();

        assertThat(run.hasNext()).isFalse();
        assertThat(hireCalls).isEqualTo(2);
        assertThat(report.shopsCreated()).isEqualTo(2);
        assertThat(report.markersCreated()).isEqualTo(3);
        assertThat(report.npcsCreated()).isEqualTo(2 * MapPublication.MAX_STAFF_PER_SHOP);
    }

    @Test
    void publishingAgainMovesTheMarkersAndCreatesNoSecondShop() {
        publication.published(map(stamp("t1", TAVERN_ASSET, 50, 20)), ALL);

        final PublicationReportDTO again = publication.published(map(stamp("t1", TAVERN_ASSET, 80, 40)), ALL);

        assertThat(again.markersCreated()).isZero();
        assertThat(again.markersUpdated()).isEqualTo(1);
        assertThat(again.shopsCreated()).isZero();
        assertThat(again.npcsCreated()).isZero();
        assertThat(markers).hasSize(1);
        assertThat(markers.values().iterator().next().x()).isEqualTo(0.8);
    }

    @Test
    void removedStampRemovesItsMarkerButKeepsItsShop() {
        publication.published(map(stamp("t1", TAVERN_ASSET, 50, 20)), ALL);

        final PublicationReportDTO report = publication.published(map(), ALL);

        assertThat(report.markersRemoved()).isEqualTo(1);
        assertThat(markers).isEmpty();
        assertThat(shops).hasSize(1);
        assertThat(report.notes()).anyMatch(note -> note.contains("bleiben bestehen"));
    }

    @Test
    void shopTypeWithoutPositionsHiresTheStandardStaffAndNamesTheType() {
        shopTypes = List.of(new ShopTypeOption(TAVERN_TYPE, "Taverne", List.of()));

        final PublicationReportDTO report = publication.published(map(stamp("t1", TAVERN_ASSET, 50, 20),
                stamp("t2", TAVERN_ASSET, 70, 20)), ALL);

        assertThat(report.shopsCreated()).isEqualTo(2);
        assertThat(hired).containsExactly("Inhaber", "Verkäufer", "Lehrling", "Inhaber", "Verkäufer", "Lehrling");
        assertThat(links.get("t1").isStaffed()).isTrue();
        assertThat(report.notes()).filteredOn(note -> note.contains("Standardpersonal") && note.contains("Taverne")).hasSize(1);
    }

    @Test
    void withoutStandardPositionsTheShopStaysUnstaffedWithANote() {
        shopTypes = List.of(new ShopTypeOption(TAVERN_TYPE, "Taverne", List.of()));
        globalPositions = List.of();

        final PublicationReportDTO report = publication.published(map(stamp("t1", TAVERN_ASSET, 50, 20)), ALL);

        assertThat(hireCalls).isZero();
        assertThat(links.get("t1").isStaffed()).isFalse();
        assertThat(report.notes()).anyMatch(note -> note.contains("fehlen im Katalog"));
    }

    @Test
    void aStaffedLinkWhoseShopHasNoEmployeesHiresAgain() {
        publication.published(map(stamp("t1", TAVERN_ASSET, 50, 20)), ALL);
        shopsWithStaff.clear();
        hired.clear();

        final PublicationReportDTO again = publication.published(map(stamp("t1", TAVERN_ASSET, 50, 20)), ALL);

        assertThat(again.shopsCreated()).isZero();
        assertThat(again.npcsCreated()).isEqualTo(MapPublication.MAX_STAFF_PER_SHOP);
        assertThat(hired).containsExactly("Wirt", "Schankmagd", "Koch");
    }

    @Test
    void aShopWithEmployeesHiresNobodyAndTheReportSaysSo() {
        publication.published(map(stamp("t1", TAVERN_ASSET, 50, 20)), ALL);

        final PublicationReportDTO again = publication.published(map(stamp("t1", TAVERN_ASSET, 50, 20)), ALL);

        assertThat(again.npcsCreated()).isZero();
        assertThat(again.notes()).anyMatch(note -> note.contains("hatten schon Personal"));
    }

    @Test
    void npcsWithoutShopsNamesTheBuildingsThatNeedAShop() {
        final PublicationReportDTO report = publication.published(map(stamp("t1", TAVERN_ASSET, 50, 20), stamp("k1", CHURCH_ASSET, 10, 10)),
                new PublicationOptions(true, false, true));

        assertThat(hireCalls).isZero();
        assertThat(report.notes()).anyMatch(note -> note.startsWith("1 Gebäude haben noch keinen Shop"));
    }

    @Test
    void onlyMarkersWhenTheUserChoseOnlyMarkers() {
        final PublicationReportDTO report = publication.published(map(stamp("t1", TAVERN_ASSET, 50, 20)),
                new PublicationOptions(true, false, false));

        assertThat(report.markersCreated()).isEqualTo(1);
        assertThat(shops).isEmpty();
        assertThat(hired).isEmpty();
        assertThat(markers.values().iterator().next().label()).isEqualTo("Taverne");
    }

    @Test
    void mapWithoutPlaceCreatesNothing() {
        final DrawnMap map = map(stamp("t1", TAVERN_ASSET, 50, 20));
        map.setPlaceId(null);

        final PublicationReportDTO report = publication.published(map, ALL);

        assertThat(markers).isEmpty();
        assertThat(report.notes()).hasSize(1);
    }

    @Test
    void nothingChosenDoesNothing() {
        assertThat(publication.published(map(stamp("t1", TAVERN_ASSET, 50, 20)), PublicationOptions.NONE))
                .isEqualTo(PublicationReportDTO.EMPTY);
        assertThat(links).isEmpty();
    }

    private static Map<String, Object> stamp(String id, long assetId, double x, double y) {
        return Map.of("id", id, "type", "STAMP", "assetId", assetId, "x", x, "y", y);
    }

    @SafeVarargs
    private static DrawnMap map(Map<String, Object>... stamps) {
        final DrawnMap map = new DrawnMap();
        map.setId(MAP_ID);
        map.setName("Kaltenbach");
        map.setPlaceId(PLACE_KALTENBACH);
        map.setDocument(Map.of(
                "size", Map.of("widthM", 100, "heightM", 50),
                "layers", List.of(
                        Map.of("kind", "OBJECTS", "level", 0, "elements", List.of(stamps)),
                        Map.of("kind", "OBJECTS", "level", -1, "elements", List.of(stamp("kanal", TAVERN_ASSET, 1, 1))))));
        return map;
    }
}
