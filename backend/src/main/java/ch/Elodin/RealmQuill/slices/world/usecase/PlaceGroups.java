package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.slices.world.usecase.WorldTreeGateway.LocationRow;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.function.Function;

/**
 * Groups of a place choice, the same as the frontend shows them (maps/adapter/placeGroups.js): by faction, then by kind
 * (cities, villages, hamlets, other places); "Ohne Fraktion" after the factions; all battlemaps in one group at the end,
 * so that they do not mix with the places without faction. Pure functions.
 */
public final class PlaceGroups {

    static final String WITHOUT_FACTION = WorldTreeInteractor.WITHOUT_FACTION;
    static final String OTHER_PLACES = "Andere Orte";
    static final String BATTLEMAPS = WorldTreeInteractor.BATTLEMAPS;
    private static final String SEPARATOR = " · ";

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
        final Comparator<LocationRow> byBattlemap = Comparator.comparing(location -> kindOf(location) == Kind.BATTLEMAP);
        final Comparator<LocationRow> byFactionPresence = Comparator.comparing(
                location -> !hasFaction(location, factionNames));
        return byBattlemap
                .thenComparing(byFactionPresence)
                .thenComparing(location -> factionName(location, factionNames), String.CASE_INSENSITIVE_ORDER)
                .thenComparing(PlaceGroups::kindOf)
                .thenComparing(nameOf, Comparator.nullsLast(String.CASE_INSENSITIVE_ORDER));
    }

    /** The places sorted by order(). */
    public static List<LocationRow> sorted(List<LocationRow> locations, Map<Integer, String> factionNames,
                                           Function<LocationRow, String> nameOf) {
        return locations.stream().sorted(order(factionNames, nameOf)).toList();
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
