package ch.Elodin.RealmQuill.slices.map.usecase.model;

import ch.Elodin.RealmQuill.slices.map.entity.MapType;

import java.util.Map;

/** Result of the wizard: basic data and the first document (built by the frontend). */
public record CreateMapRequest(String name, MapType type, Long placeId, Long worldId, Map<String, Object> document) {
}
