package ch.Elodin.RealmQuill.slices.map.usecase.model;

import ch.Elodin.RealmQuill.slices.map.entity.MapStatus;
import ch.Elodin.RealmQuill.slices.map.entity.MapType;

import java.time.Instant;

/**
 * One line of the map list. openDraftId: on a live map the id of its open draft, otherwise null.
 * draftOfId: on a draft of a live map the id of the live map. sourceMapId / sourceElementId: generated from that map
 * (building interior), else null.
 */
public record DrawnMapSummaryDTO(long id, String name, MapType type, MapStatus status, Long draftOfId, Long openDraftId,
                                 Long placeId, String placeName, Long worldId, String worldName, boolean hasPreview,
                                 Instant updatedAt, Instant publishedAt, boolean hasRender, Long sourceMapId,
                                 String sourceElementId) {
}
