package ch.Elodin.RealmQuill.slices.settlement.entity;

/** What a rule condition compares. The world is not a condition: it is the scope of the rule (worldId). */
public enum ConditionField {
    /** Faction that rules the place; value = faction id. */
    FACTION,
    /** Kind of the place; value = PlaceKind name. */
    PLACE_KIND,
    /** Type of the map that is generated; value = MapType name. */
    MAP_TYPE
}
