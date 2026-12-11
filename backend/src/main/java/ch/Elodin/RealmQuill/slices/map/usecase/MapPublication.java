package ch.Elodin.RealmQuill.slices.map.usecase;

import ch.Elodin.RealmQuill.slices.map.entity.DrawnMap;
import ch.Elodin.RealmQuill.slices.map.entity.PublicationLink;
import ch.Elodin.RealmQuill.slices.map.usecase.model.MapPlaceDTO;
import ch.Elodin.RealmQuill.slices.map.usecase.model.MarkerDraft;
import ch.Elodin.RealmQuill.slices.map.usecase.model.PublicationOptions;
import ch.Elodin.RealmQuill.slices.map.usecase.model.PublicationReportDTO;
import ch.Elodin.RealmQuill.slices.map.usecase.model.PublishedBuilding;
import ch.Elodin.RealmQuill.slices.map.usecase.model.ShopTypeOption;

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
public class MapPublication implements MapPublishListener {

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

    @Override
    public PublicationReportDTO published(DrawnMap liveMap, PublicationOptions options) {
        if (!options.any()) {
            return PublicationReportDTO.EMPTY;
        }
        if (liveMap.getPlaceId() == null) {
            return PublicationReportDTO.note("Die Karte hat keine Ortschaft: Markierungen, Shops und NPCs entstehen erst mit einer Ortschaft.");
        }
        final long started = System.nanoTime();
        final Run run = new Run(liveMap, options);
        final List<PublishedBuilding> buildings = PublishedBuildings.of(liveMap.getDocument(),
                buildingAssets.buildingsAmong(PublishedBuildings.stampAssetIds(liveMap.getDocument())));
        final Map<String, PublicationLink> linkByElement = links.findByMap(liveMap.getId()).stream()
                .collect(Collectors.toMap(PublicationLink::getElementId, Function.identity(), (first, second) -> first, HashMap::new));
        buildings.forEach(building -> run.publish(building, linkByElement.remove(building.elementId())));
        run.hireStaff();
        if (options.markers()) {
            linkByElement.values().forEach(run::removeStale);
        }
        if (buildings.isEmpty()) {
            run.notes.add("Die Karte hat keine Gebäude mit Zweck (Stempel mit Gebäude-Flag).");
        }
        // Duration in the log: large towns were slow; this line shows whether a publication needs a background job.
        LOG.info("Karte {} veroeffentlicht in {} ms: {} Gebaeude, {} Shops, {} NPCs neu", liveMap.getId(),
                (System.nanoTime() - started) / NANOS_PER_MILLI, buildings.size(), run.shopsCreated, run.npcsCreated);
        return run.report();
    }

    /** One publication: the place, the counters and the names taken in this run. */
    private final class Run {

        private final DrawnMap map;
        private final PublicationOptions options;
        private final Long worldId;
        private final List<ShopTypeOption> shopTypes;
        private final Set<String> reservedNames = new HashSet<>();
        private final List<String> notes = new ArrayList<>();
        private final List<ShopStaff.StaffOrder> staffOrders = new ArrayList<>();
        private int markersCreated;
        private int markersUpdated;
        private int markersRemoved;
        private int shopsCreated;
        private int npcsCreated;
        private int shopsKept;

        private Run(DrawnMap map, PublicationOptions options) {
            this.map = map;
            this.options = options;
            this.worldId = places.place(map.getPlaceId()).map(MapPlaceDTO::worldId).orElse(null);
            this.shopTypes = options.shops() || options.npcs() ? shops.shopTypes() : List.of();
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

        private void ensureStaff(PublicationLink link) {
            if (link.getShopId() == null || link.isStaffed() || shops.name(link.getShopId()).isEmpty()) {
                return;
            }
            final List<String> positions = shopTypes.stream().filter(type -> type.id() == orZero(link.getShopTypeId()))
                    .findFirst().map(ShopTypeOption::positions).orElse(List.of());
            final List<String> hired = positions.isEmpty() ? List.of("Besitzer") : positions.stream().limit(MAX_STAFF_PER_SHOP).toList();
            staffOrders.add(new ShopStaff.StaffOrder(link.getShopId(), hired));
            // Same transaction as hireStaff(): when hiring fails, the link is not saved as staffed either.
            link.setStaffed(true);
        }

        /** All shops in one batch: per shop, the generator would read its lists and all used names again. */
        private void hireStaff() {
            if (!staffOrders.isEmpty()) {
                npcsCreated += staff.hire(staffOrders, worldId, "Erzeugt beim Veröffentlichen der Karte «" + map.getName() + "».");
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
