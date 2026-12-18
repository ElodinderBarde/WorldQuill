package ch.Elodin.RealmQuill.slices.world.usecase.model.request;

/**
 * Map that holds markers. All maps use the same markers, zones and tools; only the owner of the map differs.
 * Single maps (place, world) hold the markers by their entity, so a new image keeps the markers.
 */
public sealed interface MapScope permits MapScope.Place, MapScope.World, MapScope.Floor, MapScope.DrawnFloor {

    /** Map of a place (city, village, other place). */
    record Place(int locationId) implements MapScope {
    }

    /** World map of a world (campaign). */
    record World(int campaignId) implements MapScope {
    }

    /** One floor of the interior of a shop: a gallery image of the subject SHOP_INTERIOR. */
    record Floor(long imageId) implements MapScope {
    }

    /** Drawn floor of the interior of a shop ("Erdgeschoss (Karte)"): a live interior map of the Map Maker. */
    record DrawnFloor(long drawnMapId) implements MapScope {
    }
}
