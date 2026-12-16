package ch.Elodin.RealmQuill.slices.map.entity;

/** Kind of a drawn map. The type sets the defaults of the wizard and filters the asset library. */
public enum MapType {
    CITY,
    VILLAGE,
    RUIN,
    BATTLEMAP,
    INTERIOR,
    CAVE,
    /** Continents, seas and climate zones; filled by the world generator of the editor. */
    WORLD
}
