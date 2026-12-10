package ch.Elodin.RealmQuill.slices.map.usecase.model;

/**
 * A place (Ortschaft) or a world that a map can belong to. worldId: world of a place; null on a world.
 * kind: CITY, VILLAGE or SITE on a place, null on a world; factionName: faction of the place or null.
 * The selection groups the places by faction and kind.
 */
public record MapPlaceDTO(long id, String name, Long worldId, String kind, String factionName) {

    /** A world, or a place without kind and faction. */
    public MapPlaceDTO(long id, String name, Long worldId) {
        this(id, name, worldId, null, null);
    }
}
