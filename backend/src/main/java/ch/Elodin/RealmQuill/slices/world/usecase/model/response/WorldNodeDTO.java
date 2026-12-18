package ch.Elodin.RealmQuill.slices.world.usecase.model.response;

import java.util.List;

/**
 * Node of the World tree. Entity nodes (city, shop, NPC ...) have an id and maybe a note;
 * group nodes ("Shops", "Clans" ...) only structure the tree and have neither.
 *
 * @param childType kind of the entries of a group (null for entity nodes); the tree offers "new ..." with it
 * @param subtype   finer kind of an entity (shop type of a shop, government type of a faction, kind of a site) or
 *                  marker of a group (quest line, "without place")
 * @param siteType  type of a site (SiteType name, for example HAMLET) on a site node, or the site type of new entries
 *                  on a group of sites ("Weiler"); null otherwise
 */
public record WorldNodeDTO(WorldNodeType type, Integer id, String name, Long noteId, WorldNodeType childType,
                           String subtype, List<WorldNodeDTO> children, String siteType) {

    public WorldNodeDTO(WorldNodeType type, Integer id, String name, Long noteId, WorldNodeType childType,
                        String subtype, List<WorldNodeDTO> children) {
        this(type, id, name, noteId, childType, subtype, children, null);
    }

    public static WorldNodeDTO group(String name, WorldNodeType childType, List<WorldNodeDTO> children) {
        return group(name, childType, null, children);
    }

    public static WorldNodeDTO group(String name, WorldNodeType childType, String subtype, List<WorldNodeDTO> children) {
        return new WorldNodeDTO(WorldNodeType.GROUP, null, name, null, childType, subtype, children);
    }

    public static WorldNodeDTO entity(WorldNodeType type, Integer id, String name, Long noteId,
                                      List<WorldNodeDTO> children) {
        return new WorldNodeDTO(type, id, name, noteId, null, null, children);
    }

    public static WorldNodeDTO leaf(WorldNodeType type, Integer id, String name, Long noteId) {
        return entity(type, id, name, noteId, List.of());
    }
}
