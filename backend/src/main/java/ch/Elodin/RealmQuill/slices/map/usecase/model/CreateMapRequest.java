package ch.Elodin.RealmQuill.slices.map.usecase.model;

import ch.Elodin.RealmQuill.slices.map.entity.MapType;

import java.util.Map;

/**
 * Result of the wizard: basic data and the first document (built by the frontend). sourceMapId and sourceElementId
 * only for a map generated from another map (interior of a building of a town), else null.
 */
public record CreateMapRequest(String name, MapType type, Long placeId, Long worldId, Map<String, Object> document,
                               Long sourceMapId, String sourceElementId) {

    /** Own map (wizard). */
    public CreateMapRequest(String name, MapType type, Long placeId, Long worldId, Map<String, Object> document) {
        this(name, type, placeId, worldId, document, null, null);
    }
}
