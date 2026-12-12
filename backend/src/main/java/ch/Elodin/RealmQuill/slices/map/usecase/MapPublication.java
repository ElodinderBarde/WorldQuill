package ch.Elodin.RealmQuill.slices.map.usecase;

import ch.Elodin.RealmQuill.slices.map.entity.DrawnMap;
import ch.Elodin.RealmQuill.slices.map.entity.PublicationLink;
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
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * Phase 4 of the Map Maker: publishing a live map with a place creates, from its building stamps (stamps with a
 * building flag), what the user chose: markers on the place map, shops (when the flag names a shop type) and the
 * staff of new shops (generated NPCs). Publishing again updates instead of duplicating: a link per stamp remembers
 * marker and shop. A removed stamp removes its marker; its shop stays, because it may hold goods and notes.
 */
public class MapPublication {

    private static final Logger LOG = LoggerFactory.getLogger(MapPublication.class);
    private static final long NANOS_PER_MILLI = 1_000_000L;

    static final int MAX_STAFF_PER_SHOP = 3;
    static final int MAX_LABEL_LENGTH = 60;

    private final BuildingAssets buildingAssets;
    private final PlaceMarkers markers;
    private final PlaceShops shops;
    private final ShopStaff staff;
    private final PublicationLinkGateway links;
    private final MapPlaceDirectory places;

    public MapPublication(BuildingAssets buildingAssets, PlaceMarkers markers, PlaceShops shops, ShopStaff staff,
                          PublicationLinkGateway links, MapPlaceDirectory places) {
        this.buildingAssets = buildingAssets;
        this.markers = markers;
        this.shops = shops;
        this.staff = staff;
        this.links = links;
        this.places = places;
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
            return new PublicationRun(liveMap, options, List.of(), Map.of(), null);
        }
        if (liveMap.getPlaceId() == null) {
            return new PublicationRun(liveMap, options, List.of(), Map.of(),
                    "Die Karte hat keine Ortschaft: Markierungen, Shops und NPCs entstehen erst mit einer Ortschaft.");
        }
        final List<PublishedBuilding> buildings = PublishedBuildings.of(liveMap.getDocument(),
                buildingAssets.buildingsAmong(PublishedBuildings.stampAssetIds(liveMap.getDocument())));
        final Map<String, PublicationLink> linkByElement = links.findByMap(liveMap.getId()).stream()
                .collect(Collectors.toMap(PublicationLink::getElementId, Function.identity(), (first, second) -> first, HashMap::new));
        return new PublicationRun(liveMap, options, buildings, linkByElement,
                buildings.isEmpty() ? "Die Karte hat keine Gebäude mit Zweck (Stempel mit Gebäude-Flag)." : null);
    }

    /** One publication: the buildings still to do, the place, the counters and the names taken so far. */
    public final class PublicationRun {

        private final DrawnMap map;
        private final PublicationOptions options;
        private final List<PublishedBuilding> buildings;
        private final Map<String, PublicationLink> linkByElement;
        private final Long worldId;
        private final List<ShopTypeOption> shopTypes;
        private final Set<String> reservedNames = new HashSet<>();
        private final List<String> notes = new ArrayList<>();
        private final List<ShopStaff.StaffOrder> staffOrders = new ArrayList<>();
        private final long started = System.nanoTime();
        private int next;
        private int markersCreated;
        private int markersUpdated;
        private int markersRemoved;
        private int shopsCreated;
        private int npcsCreated;
        private int shopsKept;

        private PublicationRun(DrawnMap map, PublicationOptions options, List<PublishedBuilding> buildings,
                               Map<String, PublicationLink> linkByElement, String note) {
            this.map = map;
            this.options = options;
            this.buildings = buildings;
            this.linkByElement = new HashMap<>(linkByElement);
            final boolean works = !buildings.isEmpty();
            this.worldId = works ? places.place(map.getPlaceId()).map(MapPlaceDTO::worldId).orElse(null) : null;
            this.shopTypes = works && (options.shops() || options.npcs()) ? shops.shopTypes() : List.of();
            if (note != null) {
                notes.add(note);
            }
        }

        public int total() {
            return buildings.size();
        }

        public int done() {
            return next;
        }

        public boolean hasNext() {
            return next < buildings.size();
        }

        /** The next buildings (at most count) with markers, shops and the staff of their new shops. */
        public void publishNext(int count) {
            final int end = (int) Math.min(buildings.size(), (long) next + count);
            for (; next < end; ++next) {
                final PublishedBuilding building = buildings.get(next);
                publish(building, linkByElement.remove(building.elementId()));
            }
            hireStaff();
        }

        /** Removes the markers of removed stamps and returns the report. Call it after the last publishNext. */
        public PublicationReportDTO finish() {
            if (options.markers()) {
                linkByElement.values().forEach(this::removeStale);
                linkByElement.clear();
            }
            if (!buildings.isEmpty()) {
                LOG.info("Karte {} veroeffentlicht in {} ms: {} Gebaeude, {} Shops, {} NPCs neu", map.getId(),
                        (System.nanoTime() - started) / NANOS_PER_MILLI, buildings.size(), shopsCreated, npcsCreated);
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
            }
            if (options.markers()) {
                placeMarker(building, link);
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
                final String name = shops.newName(type.id(), worldId, reservedNames);
                reservedNames.add(name);
                link.setShopId(shops.create(map.getPlaceId(), worldId, type.id(), name));
                link.setShopTypeId(type.id());
                ++shopsCreated;
            });
        }

        /**
         * A shop type without positions hires nobody: the staff needs a global position (admin page), and the
         * publication creates no positions. The link stays unstaffed, so a later publication hires the staff.
         */
        private void ensureStaff(PublicationLink link) {
            if (link.getShopId() == null || link.isStaffed() || shops.name(link.getShopId()).isEmpty()) {
                return;
            }
            final Optional<ShopTypeOption> type = shopTypes.stream().filter(option -> option.id() == orZero(link.getShopTypeId()))
                    .findFirst();
            final List<StaffPosition> positions = type.map(ShopTypeOption::positions).orElse(List.of());
            if (positions.isEmpty()) {
                noteOnce("Ladentyp «" + type.map(ShopTypeOption::name).orElse("?") + "» hat keine Positionen: "
                        + "seine Shops bleiben ohne Personal. Ein Admin legt die Positionen auf der Admin-Seite fest.");
                return;
            }
            staffOrders.add(new ShopStaff.StaffOrder(link.getShopId(), positions.stream().limit(MAX_STAFF_PER_SHOP).toList()));
            // hireStaff() runs in the same transaction: when hiring fails, the link is not saved as staffed either.
            link.setStaffed(true);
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
                    building.flag(), shopName.isPresent() ? link.getShopId() : null);
            if (link.getMarkerId() != null && markers.move(link.getMarkerId(), draft)) {
                ++markersUpdated;
                return;
            }
            link.setMarkerId(markers.create(map.getPlaceId(), draft));
            ++markersCreated;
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
            if (shopsKept > 0) {
                notes.add(shopsKept + " Shop(s) bleiben bestehen, obwohl ihr Gebäude nicht mehr auf der Karte ist.");
            }
            return new PublicationReportDTO(markersCreated, markersUpdated, markersRemoved, shopsCreated, npcsCreated, List.copyOf(notes));
        }
    }

    private static String label(String name) {
        final String trimmed = name == null || name.isBlank() ? "Gebäude" : name.strip();
        return trimmed.length() > MAX_LABEL_LENGTH ? trimmed.substring(0, MAX_LABEL_LENGTH) : trimmed;
    }

    private static long orZero(Long value) {
        return value == null ? 0 : value;
    }
}
