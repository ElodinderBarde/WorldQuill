package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.slices.world.entity.Location;

import java.util.Collection;
import java.util.List;

/**
 * Rules for sub-places (Unterortschaften): a place that the user cannot draw on the map of its city or village, but
 * that belongs to it (location.parent_location_id, the same relation as a battlemap).
 * <ul>
 *   <li>Only a site with a site type (Weiler, Einsiedelei, Mine, Wegkreuzung) can be a sub-place. Cities, villages and
 *       other places without type stay independent.</li>
 *   <li>A parent is a city, a village or a sub-place of the first level.</li>
 *   <li>Two levels at most: city or village &gt; sub-place &gt; sub-sub-place. Battlemaps may hang on every level
 *       and do not count.</li>
 *   <li>No cycle: a place cannot belong to itself or to one of its own sub-places.</li>
 * </ul>
 * Pure functions on the loaded locations of one campaign.
 */
public final class PlaceNesting {

    /** Levels of sub-places below a city or village. */
    static final int MAX_DEPTH = 2;
    /** Guard against a cycle in old data while the parents are followed. */
    private static final int MAX_CHAIN = 16;

    static final String ONLY_TYPED_SITES =
            "Nur Weiler, Einsiedeleien, Minen und Wegkreuzungen koennen zu einer Stadt oder einem Dorf gehoeren.";
    static final String PARENT_KINDS =
            "Eine Unterortschaft gehoert zu einer Stadt, einem Dorf oder einer Unterortschaft der ersten Ebene.";
    static final String NO_CYCLE = "Ein Ort kann nicht zu sich selbst oder zu seiner eigenen Unterortschaft gehoeren.";
    static final String TOO_DEEP =
            "Unterortschaften haben hoechstens zwei Ebenen (zum Beispiel Stadt > Mine > Wegkreuzung).";

    static final String HAS_SUB_PLACES =
            "Dieser Ort hat eigene Unterortschaften und kann darum nicht allein stehen. Zuerst die Unterortschaften loesen.";
    static final String TYPE_NEEDED =
            "Eine Unterortschaft braucht einen Ortstyp. Zuerst \"Gehoert zu\" leeren.";

    private PlaceNesting() {
    }

    /** A site with a site type: it can belong to a city, a village or a sub-place. */
    public static boolean canBeSubPlace(Location location) {
        return location != null && location.getSite() != null && location.getSite().getSiteType() != null;
    }

    /** A sub-place: a site that belongs to another place (a battlemap with parent is no sub-place). */
    public static boolean isSubPlace(Location location) {
        return location != null && location.getSite() != null && location.getParentLocation() != null;
    }

    /**
     * Checks that the child may belong to the parent. locations: all locations of the campaign (for the sub-places
     * of the child). Throws IllegalArgumentException with a German message.
     */
    public static void requireAllowed(Location child, Location parent, Collection<Location> locations) {
        if (!canBeSubPlace(child)) {
            throw new IllegalArgumentException(ONLY_TYPED_SITES);
        }
        if (parent == null || !isParentKind(parent)) {
            throw new IllegalArgumentException(PARENT_KINDS);
        }
        if (isSameOrBelow(parent, child)) {
            throw new IllegalArgumentException(NO_CYCLE);
        }
        if (depth(parent) + 1 + height(child, locations) > MAX_DEPTH) {
            throw new IllegalArgumentException(TOO_DEEP);
        }
    }

    /**
     * Checks that the sub-place may stand alone (without parent): a sub-place with sub-places of its own would leave
     * them below a place that is no parent kind.
     */
    public static void requireDetachable(Location child, Collection<Location> locations) {
        if (!subPlacesOf(child, locations).isEmpty()) {
            throw new IllegalArgumentException(HAS_SUB_PLACES);
        }
    }

    /** A sub-place keeps a site type; a site without type cannot belong to another place. */
    public static void requireTypeKept(Location site) {
        if (isSubPlace(site)) {
            throw new IllegalArgumentException(TYPE_NEEDED);
        }
    }

    /** City, village, or a sub-place of the first level (its parent is a city or village). */
    static boolean isParentKind(Location place) {
        if (place.getCity() != null || place.getVillage() != null) {
            return true;
        }
        return isSubPlace(place) && depth(place) == 1;
    }

    /** Level of the place: 0 for a place without parent, 1 for a sub-place, 2 for a sub-sub-place. */
    static int depth(Location place) {
        int depth = 0;
        for (Location current = place.getParentLocation(); current != null && depth < MAX_CHAIN;
             current = current.getParentLocation()) {
            ++depth;
        }
        return depth;
    }

    /** 1 when the place has sub-places of its own (battlemaps do not count), else 0. */
    static int height(Location place, Collection<Location> locations) {
        return subPlacesOf(place, locations).isEmpty() ? 0 : 1;
    }

    /** The sub-places (sites) whose parent is the place. */
    public static List<Location> subPlacesOf(Location place, Collection<Location> locations) {
        return locations.stream()
                .filter(location -> location.getSite() != null && location.getParentLocation() != null
                        && location.getParentLocation().getId() == place.getId())
                .toList();
    }

    /** true when the place is the child or lies below it. */
    private static boolean isSameOrBelow(Location place, Location child) {
        int steps = 0;
        for (Location current = place; current != null && steps < MAX_CHAIN; current = current.getParentLocation()) {
            if (current.getId() == child.getId()) {
                return true;
            }
            ++steps;
        }
        return false;
    }
}
