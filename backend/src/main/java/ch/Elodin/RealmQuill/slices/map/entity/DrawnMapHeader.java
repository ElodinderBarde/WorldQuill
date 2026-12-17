package ch.Elodin.RealmQuill.slices.map.entity;

import java.time.Instant;

/**
 * A drawn map without its document: enough for lists. Lists read headers because MySQL sorts whole rows; a document
 * of a generated town (several MB) does not fit into the sort buffer (error 1038 "Out of sort memory").
 */
public record DrawnMapHeader(Long id, String name, MapType type, MapStatus status, Long draftOfId, Long placeId,
                             Long worldId, String previewKey, Instant updatedAt, Instant publishedAt, Long sourceMapId,
                             String sourceElementId) {

    public static DrawnMapHeader of(DrawnMap map) {
        return new DrawnMapHeader(map.getId(), map.getName(), map.getType(), map.getStatus(), map.getDraftOfId(),
                map.getPlaceId(), map.getWorldId(), map.getPreviewKey(), map.getUpdatedAt(), map.getPublishedAt(),
                map.getSourceMapId(), map.getSourceElementId());
    }

    public boolean isDraft() {
        return status == MapStatus.DRAFT;
    }
}
