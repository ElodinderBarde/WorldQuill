package ch.Elodin.RealmQuill.slices.world.entity;

/**
 * Type of an other place (site). A site without type is an other place of any kind (ruin, fortress, dungeon ...).
 * HAMLET is a small settlement (too small for a village): the place lists show it in a group of its own.
 * The other types are special places: they stay in the group of the other places.
 */
public enum SiteType {
    HAMLET("Weiler"),
    HERMITAGE("Einsiedelei"),
    MINE("Mine"),
    CROSSROADS("Wegkreuzung");

    private final String label;

    SiteType(String label) {
        this.label = label;
    }

    /** German name of the type, as the World tree and the summary show it. */
    public String label() {
        return label;
    }
}
