package ch.Elodin.RealmQuill.slices.map.usecase.model;

/**
 * What publishing creates or updates: markers on the place map, shops, NPCs (staff of the shops, their day routine,
 * travellers). population: inhabitants for the dwellings (only with NPCs; null or 0: no households). The user chooses
 * in the publish dialog; the generator of a settlement suggests the population.
 */
public record PublicationOptions(boolean markers, boolean shops, boolean npcs, Integer population) {

    public static final PublicationOptions NONE = new PublicationOptions(false, false, false, null);

    /** Without inhabitants. */
    public PublicationOptions(boolean markers, boolean shops, boolean npcs) {
        this(markers, shops, npcs, null);
    }

    public boolean any() {
        return markers || shops || npcs;
    }

    public boolean inhabitants() {
        return npcs && population != null && population > 0;
    }
}
