package ch.Elodin.RealmQuill.slices.map.usecase.model;

import ch.Elodin.RealmQuill.slices.map.entity.MapType;

/** Basic data of a map. All fields are written; null on placeId or worldId removes the binding. */
public record UpdateMapRequest(String name, MapType type, Long placeId, Long worldId) {
}
