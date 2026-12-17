package ch.Elodin.RealmQuill.slices.map.usecase;

import ch.Elodin.RealmQuill.slices.map.usecase.model.MarkerDraft;

/** Port: markers on the map of a place (world slice). */
public interface PlaceMarkers {

    /** Returns the id of the new marker. */
    int create(long placeId, MarkerDraft marker);

    /**
     * Moves an existing marker and sets its flag; the label, note, color and layer that the user chose stay.
     * Links the shop when the marker has none yet, and the layer of the draft when the marker has no layer.
     * Returns false when the marker no longer exists.
     */
    boolean move(int markerId, MarkerDraft marker);

    /** Removes the marker when it still exists. */
    void delete(int markerId);

    /** Id of the layer "Wohnhäuser" of the current user; creates it (hidden by default) when it is missing. */
    int householdLayer();

    /** Id of the layer "Gebäude" of the current user; creates it (shown by default) when it is missing. */
    int buildingLayer();
}
