package ch.Elodin.RealmQuill.slices.world.usecase.model;

/** Kinds of rows that belong to a world and go with it (see WorldRemovalInteractor). */
public enum WorldPart {
    /** Places of every kind (table location); the city, village, site or battlemap row hangs on its place. */
    PLACE,
    CITY,
    VILLAGE,
    SITE,
    BATTLEMAP,
    FACTION,
    CLAN,
    NPC,
    SHOP,
    QUEST,
    /** Map markers of the world map, of the places and of the drawn maps of the world. */
    MARKER,
    /** Standings with a clan, a faction or a place of the world. */
    REPUTATION
}
