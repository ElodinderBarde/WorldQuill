package ch.Elodin.RealmQuill.slices.map.usecase;

import ch.Elodin.RealmQuill.slices.map.entity.DrawnMap;
import ch.Elodin.RealmQuill.slices.map.entity.PublicationLink;
import ch.Elodin.RealmQuill.slices.map.usecase.model.BuildingAssetDTO;
import ch.Elodin.RealmQuill.slices.map.usecase.model.MapPlaceDTO;
import ch.Elodin.RealmQuill.slices.map.usecase.model.MarkerDraft;
import ch.Elodin.RealmQuill.slices.map.usecase.model.PublicationOptions;
import ch.Elodin.RealmQuill.slices.map.usecase.model.PublicationReportDTO;
import ch.Elodin.RealmQuill.slices.map.usecase.model.PublishedBuilding;
import ch.Elodin.RealmQuill.slices.map.usecase.model.ShopTypeOption;
import ch.Elodin.RealmQuill.slices.map.usecase.model.StaffPosition;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.TreeSet;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * Phase 4 of the Map Maker: publishing a live map with a place creates, from its building stamps (stamps with a
 * building flag), what the user chose: markers on the place map, shops (when the flag names a shop type) and the
 * staff of new shops (generated NPCs). With NPCs and a population, the dwellings (houses without building flag) get
 * households, and all NPCs of the place get a day routine (see Settling). Publishing again updates instead of
 * duplicating: a link per stamp remembers marker, shop and household. A removed stamp removes its marker; its shop
 * and its household stay, because they may hold goods, notes and relations.
 */
public class MapPublication {

    private static final Logger LOG = LoggerFactory.getLogger(MapPublication.class);
    private static final long NANOS_PER_MILLI = 1_000_000L;

    static final int MAX_STAFF_PER_SHOP = 3;
    static final int MAX_LABEL_LENGTH = 60;
    /** Households per transaction of the job: a household generates several NPCs with family tree and day routine. */
    static final int HOUSEHOLDS_PER_STEP = 5;
    private static final BuildingAssetDTO DWELLING = new BuildingAssetDTO("Wohnhaus", null);
    /** Staff of a shop type without own positions: global positions (V67 makes sure they exist). */
    static final List<String> STANDARD_POSITIONS = List.of("Inhaber", "Verkäufer", "Lehrling");

    private final BuildingAssets buildingAssets;
    private final PlaceMarkers markers;
    private final PlaceShops shops;
    private final ShopStaff staff;
    private final PublicationLinkGateway links;
    private final MapPlaceDirectory places;
    private final InhabitantPorts inhabitants;

    public MapPublication(BuildingAssets buildingAssets, PlaceMarkers markers, PlaceShops shops, ShopStaff staff,
                          PublicationLinkGateway links, MapPlaceDirectory places, InhabitantPorts inhabitants) {
        this.buildingAssets = buildingAssets;
        this.markers = markers;
        this.shops = shops;
        this.staff = staff;
        this.links = links;
        this.places = places;
        this.inhabitants = inhabitants;
    }

    /** The whole publication at once (tests, small maps). The job (MapPublicationJob) runs it in pieces instead. */
    public PublicationReportDTO published(DrawnMap liveMap, PublicationOptions options) {
        final PublicationRun run = start(liveMap, options);
        while (run.hasNext()) {
            run.publishNext(Integer.MAX_VALUE);
        }
        return run.finish();
    }

    /**
     * Prepares a publication: buildings of the map, existing links, place, shop types. Call it, every publishNext and
     * finish each in a transaction; between them the run keeps its state (names taken, counters).
     */
    public PublicationRun start(DrawnMap liveMap, PublicationOptions options) {
        if (!options.any()) {
            return new PublicationRun(liveMap, options, List.of(), List.of(), Map.of(), null);
        }
        if (liveMap.getPlaceId() == null) {
            return new PublicationRun(liveMap, options, List.of(), List.of(), Map.of(),
                    "Die Karte hat keine Ortschaft: Markierungen, Shops und NPCs entstehen erst mit einer Ortschaft.");
        }
        final Set<Long> assetIds = PublishedBuildings.stampAssetIds(liveMap.getDocument());
        final List<PublishedBuilding> buildings = PublishedBuildings.of(liveMap.getDocument(), buildingAssets.buildingsAmong(assetIds));
        final List<PublishedBuilding> dwellings = PublishedBuildings.of(liveMap.getDocument(), inhabitants.dwellings().dwellingsAmong(assetIds)
                .stream().collect(Collectors.toMap(Function.identity(), id -> DWELLING)));
        final Map<String, PublicationLink> linkByElement = links.findByMap(liveMap.getId()).stream()
                .collect(Collectors.toMap(PublicationLink::getElementId, Function.identity(), (first, second) -> first, HashMap::new));
        return new PublicationRun(liveMap, options, buildings, dwellings, linkByElement, buildings.isEmpty() && dwellings.isEmpty()
                ? "Die Karte hat keine Gebäude (Stempel mit Gebäude-Flag oder Wohnhäuser)." : null);
    }

    /**
     * One publication: the buildings and then the dwellings still to do, the place, the counters and the names taken
     * so far. The dwellings come last, so that the staff of all shops exists when the households are formed.
     */
    public final class PublicationRun {

        private final DrawnMap map;
        private final PublicationOptions options;
        private final List<PublishedBuilding> buildings;
        private final List<PublishedBuilding> dwellings;
        private final Map<String, PublicationLink> linkByElement;
        private final Settling settling;
        private final Long worldId;
        private final List<ShopTypeOption> shopTypes;
        private final Set<String> reservedNames = new HashSet<>();
        private final List<String> notes = new ArrayList<>();
        private final List<ShopStaff.StaffOrder> staffOrders = new ArrayList<>();
        private final Set<String> typesWithStandardStaff = new TreeSet<>(String.CASE_INSENSITIVE_ORDER);
        private List<StaffPosition> standardPositions;
        private final long started = System.nanoTime();
        private int next;
        private int markersCreated;
        private int markersUpdated;
        private int markersRemoved;
        private int shopsCreated;
        private int itemsStocked;
        private int npcsCreated;
        private int shopsKept;
        private int shopsAlreadyStaffed;
        private int buildingsWithoutShop;
        /** Layer "Gebäude", read on the first building marker. */
        private Integer buildingLayerId;

        private PublicationRun(DrawnMap map, PublicationOptions options, List<PublishedBuilding> buildings,
                               List<PublishedBuilding> dwellings, Map<String, PublicationLink> linkByElement, String note) {
            this.map = map;
            this.options = options;
            this.buildings = buildings;
            this.dwellings = dwellings;
            this.linkByElement = new HashMap<>(linkByElement);
            final boolean works = !buildings.isEmpty() || !dwellings.isEmpty();
            this.worldId = works ? places.place(map.getPlaceId()).map(MapPlaceDTO::worldId).orElse(null) : null;
            this.shopTypes = works && (options.shops() || options.npcs()) ? shops.shopTypes() : List.of();
            if (note != null) {
                notes.add(note);
            }
            this.settling = new Settling(inhabitants, markers, links, map, worldId, options, dwellings, linkByElement);
        }

        public int total() {
            return buildings.size() + dwellings.size();
        }

        public int done() {
            return next;
        }

        public boolean hasNext() {
            return next < total();
        }

        /**
         * The next buildings (at most count) with markers, shops and the staff of their new shops; then the next
         * dwellings (at most HOUSEHOLDS_PER_STEP per call) with their households.
         */
        public void publishNext(int count) {
            int done = 0;
            int households = 0;
            for (; hasNext() && done < count && households < HOUSEHOLDS_PER_STEP; ++next, ++done) {
                if (next < buildings.size()) {
                    final PublishedBuilding building = buildings.get(next);
                    publish(building, linkByElement.remove(building.elementId()));
                } else {
                    // The households need the staff of the shops of this piece.
                    hireStaff();
                    final PublishedBuilding dwelling = dwellings.get(next - buildings.size());
                    settling.publish(dwelling, linkByElement.remove(dwelling.elementId()));
                    ++households;
                }
            }
            hireStaff();
        }

        /** Removes the markers of removed stamps and returns the report. Call it after the last publishNext. */
        public PublicationReportDTO finish() {
            settling.finish(notes);
            if (itemsStocked > 0) {
                notes.add(itemsStocked + " Waren aus den Sortiment-Vorlagen in die neuen Shops gelegt.");
            }
            if (options.markers()) {
                linkByElement.values().forEach(this::removeStale);
                linkByElement.clear();
            }
            if (total() > 0) {
                LOG.info("Karte {} veroeffentlicht in {} ms: {} Gebaeude, {} Wohnhaeuser, {} Shops, {} Haushalte, {} NPCs neu",
                        map.getId(), (System.nanoTime() - started) / NANOS_PER_MILLI, buildings.size(), dwellings.size(),
                        shopsCreated, settling.householdsCreated(), npcsCreated + settling.npcsCreated());
            }
            return report();
        }

        private void publish(PublishedBuilding building, PublicationLink existing) {
            final PublicationLink link = existing != null ? existing : new PublicationLink(map.getId(), building.elementId());
            if (options.shops()) {
                ensureShop(building, link);
            }
            if (options.npcs()) {
                ensureStaff(link);
                if (link.getShopId() == null && ShopTypeMatch.forFlag(building.flag(), shopTypes).isPresent()) {
                    ++buildingsWithoutShop;
                }
            }
            if (options.markers()) {
                placeMarker(building, link);
            }
            if (link.getShopId() != null) {
                settling.knowShop(link.getShopId(), link.getShopTypeId());
            }
            links.save(link);
        }

        private void ensureShop(PublishedBuilding building, PublicationLink link) {
            if (link.getShopId() != null && shops.name(link.getShopId()).isPresent()) {
                return;
            }
            link.setShopId(null);
            link.setStaffed(false);
            ShopTypeMatch.forFlag(building.flag(), shopTypes).ifPresent(type -> {
                // A name on the stamp wins: fixed names of the settlement rules are exempt from the duplicate check.
                final String name = building.shopName() != null ? building.shopName() : shops.newName(type.id(), worldId, reservedNames);
                reservedNames.add(name);
                link.setShopId(shops.create(map.getPlaceId(), worldId, type.id(), name));
                link.setShopTypeId(type.id());
                ++shopsCreated;
                if (options.stock()) {
                    itemsStocked += shops.stock(link.getShopId(), type.name());
                }
            });
        }

        /**
         * The staffed flag of the link alone is not trusted: older publications set it while the staff stayed
         * invisible, or the user deleted the staff. A shop without employees hires again. A shop type without own
         * positions hires the standard positions; the report names these types.
         */
        private void ensureStaff(PublicationLink link) {
            if (link.getShopId() == null || shops.name(link.getShopId()).isEmpty()) {
                return;
            }
            if (shops.hasStaff(link.getShopId())) {
                link.setStaffed(true);
                ++shopsAlreadyStaffed;
                return;
            }
            final Optional<ShopTypeOption> type = shopTypes.stream().filter(option -> option.id() == orZero(link.getShopTypeId()))
                    .findFirst();
            List<StaffPosition> positions = type.map(ShopTypeOption::positions).orElse(List.of());
            if (positions.isEmpty()) {
                positions = standardPositions();
                if (positions.isEmpty()) {
                    noteOnce("Die Standardpositionen (" + String.join(", ", STANDARD_POSITIONS) + ") fehlen im Katalog: "
                            + "Shops ohne eigene Positionen bleiben ohne Personal.");
                    return;
                }
                typesWithStandardStaff.add(type.map(ShopTypeOption::name).orElse("?"));
            }
            staffOrders.add(new ShopStaff.StaffOrder(link.getShopId(), positions.stream().limit(MAX_STAFF_PER_SHOP).toList()));
            // hireStaff() runs in the same transaction: when hiring fails, the link is not saved as staffed either.
            link.setStaffed(true);
        }

        private List<StaffPosition> standardPositions() {
            if (standardPositions == null) {
                standardPositions = shops.globalPositions(STANDARD_POSITIONS);
            }
            return standardPositions;
        }

        /**
         * The shops of this piece in one batch: per shop, the generator would read its lists and all used names again.
         * Same transaction as the links that say "staffed".
         */
        private void hireStaff() {
            if (!staffOrders.isEmpty()) {
                npcsCreated += staff.hire(List.copyOf(staffOrders), worldId, "Erzeugt beim Veröffentlichen der Karte «" + map.getName() + "».");
                staffOrders.clear();
            }
        }

        private void noteOnce(String note) {
            if (!notes.contains(note)) {
                notes.add(note);
            }
        }

        private void placeMarker(PublishedBuilding building, PublicationLink link) {
            final Optional<String> shopName = link.getShopId() == null ? Optional.empty() : shops.name(link.getShopId());
            final MarkerDraft draft = new MarkerDraft(building.x(), building.y(), label(shopName.orElse(building.assetName())),
                    building.flag(), shopName.isPresent() ? link.getShopId() : null, buildingLayer());
            if (link.getMarkerId() != null && markers.move(link.getMarkerId(), draft)) {
                ++markersUpdated;
                return;
            }
            link.setMarkerId(markers.create(map.getPlaceId(), draft));
            ++markersCreated;
        }

        private int buildingLayer() {
            if (buildingLayerId == null) {
                buildingLayerId = markers.buildingLayer();
            }
            return buildingLayerId;
        }

        private void removeStale(PublicationLink link) {
            if (link.getMarkerId() != null) {
                markers.delete(link.getMarkerId());
                ++markersRemoved;
            }
            if (link.getShopId() != null && shops.name(link.getShopId()).isPresent()) {
                ++shopsKept;
            }
            links.delete(link);
        }

        private PublicationReportDTO report() {
            if (!typesWithStandardStaff.isEmpty()) {
                notes.add("Ohne eigene Positionen, daher mit Standardpersonal (" + String.join(", ", STANDARD_POSITIONS) + "): "
                        + String.join(", ", typesWithStandardStaff) + ". Ein Admin legt passende Positionen auf der Admin-Seite fest.");
            }
            if (shopsAlreadyStaffed > 0) {
                notes.add(shopsAlreadyStaffed + " Shop(s) hatten schon Personal und bekamen keine neuen NPCs.");
            }
            if (buildingsWithoutShop > 0) {
                notes.add(buildingsWithoutShop + " Gebäude haben noch keinen Shop: Personal entsteht nur zusammen mit dem Shop. "
                        + "Wählen Sie beim Veröffentlichen auch «Shops».");
            }
            if (shopsKept > 0) {
                notes.add(shopsKept + " Shop(s) bleiben bestehen, obwohl ihr Gebäude nicht mehr auf der Karte ist.");
            }
            return new PublicationReportDTO(markersCreated + settling.markersCreated(), markersUpdated + settling.markersUpdated(),
                    markersRemoved, shopsCreated, npcsCreated + settling.npcsCreated(), settling.householdsCreated(), List.copyOf(notes));
        }
    }

    static String label(String name) {
        final String trimmed = name == null || name.isBlank() ? "Gebäude" : name.strip();
        return trimmed.length() > MAX_LABEL_LENGTH ? trimmed.substring(0, MAX_LABEL_LENGTH) : trimmed;
    }

    private static long orZero(Long value) {
        return value == null ? 0 : value;
    }
}
