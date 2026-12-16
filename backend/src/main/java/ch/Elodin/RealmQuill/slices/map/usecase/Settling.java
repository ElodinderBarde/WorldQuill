package ch.Elodin.RealmQuill.slices.map.usecase;

import ch.Elodin.RealmQuill.slices.map.entity.DrawnMap;
import ch.Elodin.RealmQuill.slices.map.entity.PublicationLink;
import ch.Elodin.RealmQuill.slices.map.usecase.model.DwellingPlan;
import ch.Elodin.RealmQuill.slices.map.usecase.model.MarkerDraft;
import ch.Elodin.RealmQuill.slices.map.usecase.model.MemberDay;
import ch.Elodin.RealmQuill.slices.map.usecase.model.PublicationOptions;
import ch.Elodin.RealmQuill.slices.map.usecase.model.PublishedBuilding;
import ch.Elodin.RealmQuill.slices.map.usecase.model.ShopRoutine;

import java.util.ArrayDeque;
import java.util.Deque;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.IntStream;

/**
 * Inhabitants of one publication: a household per dwelling (the employees of the shops first as heads), a marker
 * "Wohnhaus Familie X" on the layer "Wohnhäuser", the day of staff and inhabitants, and a few travellers. A dwelling
 * with a household keeps it: publishing again moves its marker and settles only the empty dwellings.
 */
final class Settling {

    /** Upper limit per publication: a city of 4000 would make the NPC lists unusable and the job very long. */
    static final int MAX_INHABITANTS = 500;
    static final int MIN_TRAVELLERS = 2;
    static final int MAX_TRAVELLERS = 5;
    static final String HOUSEHOLD_LABEL = "Wohnhaus Familie ";
    /** Flag of the marker of a dwelling: the token "Wohnhaus" (frontend world/usecase/buildingFlagCatalog.js). */
    static final String HOUSEHOLD_FLAG = "wohnhaus";

    private final InhabitantPorts ports;
    private final PlaceMarkers markers;
    private final PublicationLinkGateway links;
    private final DrawnMap map;
    private final Long worldId;
    private final PublicationOptions options;
    private final String note;
    private final int dwellingCount;
    private final int emptyDwellingCount;
    private final Map<Integer, Long> shopTypeByShop = new HashMap<>();
    private Deque<DwellingPlan> plans;
    private Deque<Households.Resident> staff;
    private DayPlanner dayPlanner;
    private Integer layerId;
    private int plannedInhabitants;
    private int householdsCreated;
    private int inhabitantsCreated;
    private int travellersCreated;
    private int markersCreated;
    private int markersUpdated;

    Settling(InhabitantPorts ports, PlaceMarkers markers, PublicationLinkGateway links, DrawnMap map, Long worldId,
             PublicationOptions options, List<PublishedBuilding> dwellings, Map<String, PublicationLink> linkByElement) {
        this.ports = ports;
        this.markers = markers;
        this.links = links;
        this.map = map;
        this.worldId = worldId;
        this.options = options;
        this.note = "Erzeugt beim Veröffentlichen der Karte «" + map.getName() + "».";
        this.dwellingCount = dwellings.size();
        this.emptyDwellingCount = (int) dwellings.stream()
                .filter(dwelling -> linkByElement.get(dwelling.elementId()) == null
                        || linkByElement.get(dwelling.elementId()).getHouseholdName() == null)
                .count();
    }

    /** A shop of the map: its staff gets a day routine and its guests come from the inhabitants. */
    void knowShop(int shopId, Long shopTypeId) {
        shopTypeByShop.put(shopId, shopTypeId);
    }

    void publish(PublishedBuilding dwelling, PublicationLink existing) {
        final PublicationLink link = existing != null ? existing : new PublicationLink(map.getId(), dwelling.elementId());
        if (link.getHouseholdName() == null) {
            if (options.inhabitants()) {
                settle(dwelling, link);
            }
        } else if (options.markers()) {
            placeMarker(dwelling, link);
        }
        if (link.getHouseholdName() != null) {
            links.save(link);
        }
    }

    /** Day of the employees without dwelling, travellers, notes. Call it once, after the last dwelling. */
    void finish(List<String> notes) {
        if (!options.npcs()) {
            return;
        }
        final List<Households.Resident> withoutDwelling = List.copyOf(staff());
        staff().clear();
        withoutDwelling.forEach(resident -> planDay(resident.npcId(), resident.shopId(), null));
        // Travellers belong to a populated place: "NPCs" without population creates only the staff, as before.
        if (options.inhabitants()) {
            arriveTravellers();
        }
        addNotes(notes, withoutDwelling.size());
    }

    int householdsCreated() {
        return householdsCreated;
    }

    int npcsCreated() {
        return inhabitantsCreated + travellersCreated;
    }

    int markersCreated() {
        return markersCreated;
    }

    int markersUpdated() {
        return markersUpdated;
    }

    private void settle(PublishedBuilding dwelling, PublicationLink link) {
        final DwellingPlan plan = plans().poll();
        if (plan == null || !plan.inhabited()) {
            return;
        }
        final Households.Resident head = staff().poll();
        final Households.SettledHousehold household = ports.households().settle(
                new Households.HouseholdOrder(head == null ? null : head.npcId(), plan.relatives()), worldId, map.getPlaceId(), note);
        if (household.memberIds().isEmpty()) {
            return;
        }
        link.setHouseholdName(familyName(household.familyName()));
        placeMarker(dwelling, link);
        ports.households().moveIn(household.memberIds(), link.getMarkerId());
        ++householdsCreated;
        inhabitantsCreated += household.memberIds().size() - (head == null ? 0 : 1);
        IntStream.range(0, household.memberIds().size()).forEach(index -> planDay(household.memberIds().get(index),
                index == 0 && head != null ? head.shopId() : null, link.getMarkerId()));
    }

    private void planDay(int npcId, Integer workShopId, Integer homeMarkerId) {
        final MemberDay day = dayPlanner().forResident(workShopId, homeMarkerId);
        ports.households().planDay(npcId, map.getPlaceId(), day.places());
        if (workShopId == null) {
            day.favouriteShopId().ifPresent(shop -> ports.households().becomeRegular(npcId, shop));
        }
    }

    private void arriveTravellers() {
        final List<Integer> lodgings = dayPlanner().lodgings();
        if (lodgings.isEmpty() || ports.households().travellersIn(lodgings) > 0) {
            return;
        }
        final int count = MIN_TRAVELLERS + ports.random().nextInt(MAX_TRAVELLERS - MIN_TRAVELLERS + 1);
        final List<Integer> chosen = IntStream.range(0, count)
                .mapToObj(index -> lodgings.get(ports.random().nextInt(lodgings.size())))
                .toList();
        final List<Integer> travellers = ports.households().newTravellers(chosen, worldId, map.getPlaceId(), note);
        IntStream.range(0, travellers.size()).forEach(index -> ports.households().planDay(travellers.get(index), map.getPlaceId(),
                dayPlanner().forTraveller(chosen.get(index)).places()));
        travellersCreated = travellers.size();
    }

    private void placeMarker(PublishedBuilding dwelling, PublicationLink link) {
        final MarkerDraft draft = new MarkerDraft(dwelling.x(), dwelling.y(),
                MapPublication.label(HOUSEHOLD_LABEL + link.getHouseholdName()), HOUSEHOLD_FLAG, null, layer());
        if (link.getMarkerId() != null && markers.move(link.getMarkerId(), draft)) {
            ++markersUpdated;
            return;
        }
        link.setMarkerId(markers.create(map.getPlaceId(), draft));
        ++markersCreated;
    }

    private void addNotes(List<String> notes, int staffWithoutDwelling) {
        if (!options.inhabitants()) {
            return;
        }
        if (dwellingCount == 0) {
            notes.add("Die Karte hat keine Wohnhäuser (Häuser ohne Gebäude-Flag): Es entstehen keine Familien.");
        } else if (emptyDwellingCount == 0) {
            notes.add("Alle " + dwellingCount + " Wohnhäuser sind schon bewohnt.");
        }
        if (options.population() > MAX_INHABITANTS) {
            notes.add("Pro Veröffentlichung entstehen höchstens " + MAX_INHABITANTS + " Einwohner (gewünscht: "
                    + options.population() + ").");
        }
        if (plans != null && plannedInhabitants < wantedInhabitants()) {
            notes.add("Die Wohnhäuser bieten Platz für " + plannedInhabitants + " von " + wantedInhabitants() + " Einwohnern.");
        }
        if (staffWithoutDwelling > 0) {
            notes.add(staffWithoutDwelling + " Angestellte haben kein Wohnhaus: Die Karte hat zu wenige Wohnhäuser.");
        }
        if (travellersCreated > 0) {
            notes.add(travellersCreated + " Reisende sind als Gäste angekommen.");
        }
    }

    // Only the empty dwellings are settled: their share of the wished population.
    private int wantedInhabitants() {
        return dwellingCount == 0 ? 0
                : (int) Math.round((double) Math.min(options.population(), MAX_INHABITANTS) * emptyDwellingCount / dwellingCount);
    }

    private Deque<DwellingPlan> plans() {
        if (plans == null) {
            plans = new ArrayDeque<>(new HouseholdPlanner(ports.random()).plan(emptyDwellingCount, wantedInhabitants()));
            plannedInhabitants = plans.stream().mapToInt(DwellingPlan::size).sum();
        }
        return plans;
    }

    // Read after the staff of all buildings is hired: the buildings come before the dwellings.
    private Deque<Households.Resident> staff() {
        if (staff == null) {
            staff = new ArrayDeque<>(shopTypeByShop.isEmpty() ? List.of() : ports.households().staffWithoutHome(shopTypeByShop.keySet()));
        }
        return staff;
    }

    private DayPlanner dayPlanner() {
        if (dayPlanner == null) {
            final Map<Long, ShopRoutine> rules = ports.routines().byShopType();
            final Map<Integer, ShopRoutine> routineByShop = new HashMap<>();
            shopTypeByShop.forEach((shop, type) -> {
                if (type != null && rules.containsKey(type)) {
                    routineByShop.put(shop, rules.get(type));
                }
            });
            dayPlanner = new DayPlanner(ports.random(), routineByShop);
        }
        return dayPlanner;
    }

    private Integer layer() {
        if (layerId == null) {
            layerId = markers.householdLayer();
        }
        return layerId;
    }

    private static String familyName(String name) {
        final String trimmed = name == null || name.isBlank() ? "?" : name.strip();
        return trimmed.length() > PublicationLink.MAX_HOUSEHOLD_NAME_LENGTH
                ? trimmed.substring(0, PublicationLink.MAX_HOUSEHOLD_NAME_LENGTH) : trimmed;
    }
}
