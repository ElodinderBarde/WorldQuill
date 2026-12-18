package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.slices.world.usecase.WorldTreeGateway.LocationRow;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.function.Function;

/**
 * Groups of a place choice, the same as the frontend shows them (maps/adapter/placeGroups.js): by faction, then by kind
 * (cities, villages, hamlets, other places); "Ohne Fraktion" after the factions; all battlemaps in one group at the end,
 * so that they do not mix with the places without faction. A sub-place (a site with a parent) stands in the group of
 * its city or village, right after it, with the path as name ("Hafenstadt › Mine"). Pure functions.
 */
public final class PlaceGroups {

    static final String WITHOUT_FACTION = WorldTreeInteractor.WITHOUT_FACTION;
    static final String OTHER_PLACES = "Andere Orte";
    static final String BATTLEMAPS = WorldTreeInteractor.BATTLEMAPS;
    private static final String SEPARATOR = " · ";
    /** Between the names of a path: "Hafenstadt › Mine › Wegkreuzung". */
    public static final String PATH_SEPARATOR = " › ";
    /** Guard against a cycle in old data. */
    private static final int MAX_CHAIN = 16;

    private enum Kind {
        CITY(WorldTreeInteractor.CITIES),
        VILLAGE(WorldTreeInteractor.VILLAGES),
        HAMLET(WorldTreeInteractor.HAMLETS),
        SITE(OTHER_PLACES),
        BATTLEMAP(BATTLEMAPS);

        private final String label;

        Kind(String label) {
            this.label = label;
        }
    }

    private PlaceGroups() {
    }

    /** Label of the group of the place, for example "Konföderation · Städte"; "Battlemaps" for every battlemap. */
    public static String label(LocationRow location, Map<Integer, String> factionNames) {
        return label(location, factionNames, Map.of());
    }

    /** As label(location, factionNames); a sub-place gets the group of its city or village (byId: all places by id). */
    public static String label(LocationRow place, Map<Integer, String> factionNames, Map<Integer, LocationRow> byId) {
        final LocationRow location = rootOf(place, byId);
        final Kind kind = kindOf(location);
        if (kind == Kind.BATTLEMAP) {
            return BATTLEMAPS;
        }
        return factionName(location, factionNames) + SEPARATOR + kind.label;
    }

    /**
     * Order of the places in a choice: factions by name, "Ohne Fraktion", then the battlemaps; inside a faction by kind,
     * then by the name that nameOf gives.
     */
    public static Comparator<LocationRow> order(Map<Integer, String> factionNames, Function<LocationRow, String> nameOf) {
        return order(factionNames, nameOf, Map.of());
    }

    /** As order(factionNames, nameOf); a sub-place follows its city or village (byId: all places by id). */
    public static Comparator<LocationRow> order(Map<Integer, String> factionNames, Function<LocationRow, String> nameOf,
                                                Map<Integer, LocationRow> byId) {
        final Function<LocationRow, LocationRow> root = location -> rootOf(location, byId);
        final Comparator<LocationRow> byBattlemap = Comparator.comparing(location -> kindOf(root.apply(location)) == Kind.BATTLEMAP);
        final Comparator<LocationRow> byFactionPresence = Comparator.comparing(
                location -> !hasFaction(root.apply(location), factionNames));
        return byBattlemap
                .thenComparing(byFactionPresence)
                .thenComparing(location -> factionName(root.apply(location), factionNames), String.CASE_INSENSITIVE_ORDER)
                .thenComparing(location -> kindOf(root.apply(location)))
                .thenComparing(location -> pathOf(location, byId, nameOf), Comparator.nullsLast(String.CASE_INSENSITIVE_ORDER));
    }

    /** The places sorted by order(). */
    public static List<LocationRow> sorted(List<LocationRow> locations, Map<Integer, String> factionNames,
                                           Function<LocationRow, String> nameOf) {
        return sorted(locations, factionNames, nameOf, Map.of());
    }

    /** The places sorted by order(factionNames, nameOf, byId). */
    public static List<LocationRow> sorted(List<LocationRow> locations, Map<Integer, String> factionNames,
                                           Function<LocationRow, String> nameOf, Map<Integer, LocationRow> byId) {
        return locations.stream().sorted(order(factionNames, nameOf, byId)).toList();
    }

    /** true for a site with a parent that is in byId (a battlemap with parent is no sub-place). */
    public static boolean isSubPlace(LocationRow location, Map<Integer, LocationRow> byId) {
        return location.siteId() != null && location.parentLocationId() != null
                && byId.containsKey(location.parentLocationId());
    }

    /** Name with the names of the places above it: "Hafenstadt › Mine"; the name alone for every other place. */
    public static String pathOf(LocationRow location, Map<Integer, LocationRow> byId, Function<LocationRow, String> nameOf) {
        final StringBuilder path = new StringBuilder(String.valueOf(nameOf.apply(location)));
        LocationRow current = location;
        for (int step = 0; isSubPlace(current, byId) && step < MAX_CHAIN; ++step) {
            current = byId.get(current.parentLocationId());
            path.insert(0, nameOf.apply(current) + PATH_SEPARATOR);
        }
        return path.toString();
    }

    /** City or village at the top of a sub-place; the place itself for every other place. */
    static LocationRow rootOf(LocationRow location, Map<Integer, LocationRow> byId) {
        LocationRow current = location;
        for (int step = 0; isSubPlace(current, byId) && step < MAX_CHAIN; ++step) {
            current = byId.get(current.parentLocationId());
        }
        return current;
    }

    /** factionNames: the political factions; a place of a religion counts as without faction (as in the World tree). */
    private static boolean hasFaction(LocationRow location, Map<Integer, String> factionNames) {
        return location.factionId() != null && factionNames.containsKey(location.factionId());
    }

    private static String factionName(LocationRow location, Map<Integer, String> factionNames) {
        return hasFaction(location, factionNames) ? factionNames.get(location.factionId()) : WITHOUT_FACTION;
    }

    private static Kind kindOf(LocationRow location) {
        if (location.cityId() != null) {
            return Kind.CITY;
        }
        if (location.villageId() != null) {
            return Kind.VILLAGE;
        }
        if (location.hamlet()) {
            return Kind.HAMLET;
        }
        return location.siteId() != null ? Kind.SITE : Kind.BATTLEMAP;
    }
}
