package ch.Elodin.RealmQuill.slices.world.usecase.model.response;

/** What the delete of a world takes along; the question before the delete names these numbers. */
public record WorldRemovalPreviewDTO(int worldId, String worldName, int places, int factions, int clans, int npcs,
                                     int shops, int quests, int markers) {
}
