package ch.Elodin.RealmQuill.slices.world.usecase.model;

import java.util.EnumMap;
import java.util.List;
import java.util.Map;

/**
 * Ids of everything that belongs to one world, read before the world is deleted.
 *
 * @param worldId the world (campaign)
 * @param ids     ids per kind; a missing kind has no rows
 * @param noteIds notes of the world and of its entries (entity notes; own notes of the user are no part of it)
 */
public record WorldContents(int worldId, Map<WorldPart, List<Integer>> ids, List<Long> noteIds) {

    public WorldContents {
        final Map<WorldPart, List<Integer>> copy = new EnumMap<>(WorldPart.class);
        ids.forEach((part, partIds) -> copy.put(part, List.copyOf(partIds)));
        ids = Map.copyOf(copy);
        noteIds = List.copyOf(noteIds);
    }

    public List<Integer> ids(WorldPart part) {
        return ids.getOrDefault(part, List.of());
    }

    public int count(WorldPart part) {
        return ids(part).size();
    }
}
