package ch.Elodin.RealmQuill.slices.map.usecase.model;

/**
 * What publishing creates or updates from the building stamps: markers on the place map, shops, staff (NPCs) of
 * the shops. The user chooses in the publish dialog.
 */
public record PublicationOptions(boolean markers, boolean shops, boolean npcs) {

    public static final PublicationOptions NONE = new PublicationOptions(false, false, false);

    public boolean any() {
        return markers || shops || npcs;
    }
}
