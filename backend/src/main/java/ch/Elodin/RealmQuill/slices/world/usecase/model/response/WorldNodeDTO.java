package ch.Elodin.RealmQuill.slices.world.usecase.model.response;

import java.util.List;

/**
 * Node of the World tree. Entity nodes (city, shop, NPC ...) have an id and maybe a note;
 * group nodes ("Shops", "Clans" ...) only structure the tree and have neither.
 */
public record WorldNodeDTO(WorldNodeType type, Integer id, String name, Long noteId, List<WorldNodeDTO> children) {

    public static WorldNodeDTO group(String name, List<WorldNodeDTO> children) {
        return new WorldNodeDTO(WorldNodeType.GROUP, null, name, null, children);
    }

    public static WorldNodeDTO leaf(WorldNodeType type, Integer id, String name, Long noteId) {
        return new WorldNodeDTO(type, id, name, noteId, List.of());
    }
}
