package ch.Elodin.RealmQuill.slices.npc.usecase.model.response;

import java.util.List;

/**
 * Inhabited dwelling: the marker of the house ("Wohnhaus Familie X", map publication) with its residents.
 * locationId: place of the marker, or null.
 */
public record HouseholdDTO(int markerId, String label, Integer locationId, List<Resident> residents) {

    public record Resident(int npcId, String name) {
    }
}
