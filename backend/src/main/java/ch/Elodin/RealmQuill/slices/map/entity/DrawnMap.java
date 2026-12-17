package ch.Elodin.RealmQuill.slices.map.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;
import java.util.Map;

/**
 * Map of the Map Maker. The drawing (layers, elements, background, grid) is one JSON document: hundreds of elements
 * as rows would make loading and saving expensive. Draft and live map are the same kind of row with another status.
 * A draft of a live map points to it (draftOfId); publishing copies the draft into the live map.
 */
@Entity @Table(name = "drawn_map")
public class DrawnMap {

    public static final int MAX_NAME_LENGTH = 120;
    public static final int MAX_SOURCE_ELEMENT_ID_LENGTH = 64;

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "owner_id", nullable = false, updatable = false)
    private Long ownerId;

    @Column(name = "name", nullable = false, length = MAX_NAME_LENGTH)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(name = "map_type", nullable = false, length = 20)
    private MapType type;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 10)
    private MapStatus status;

    /** Only on a draft of a live map: id of the live map. Plain id: the draft never loads the live map. */
    @Column(name = "draft_of_id", updatable = false)
    private Long draftOfId;

    /** Map generated from another map (interior of a town building): id of that map (its live id), else null. */
    @Column(name = "source_map_id")
    private Long sourceMapId;

    /** With sourceMapId: id of the element (building stamp) in the document of the source map. */
    @Column(name = "source_element_id", length = MAX_SOURCE_ELEMENT_ID_LENGTH)
    private String sourceElementId;

    /** Optional binding to a place (Ortschaft) of RealmQuill. Plain id until the merge. */
    @Column(name = "place_id")
    private Long placeId;

    /** Optional binding to a world (campaign) of RealmQuill. Plain id until the merge. */
    @Column(name = "world_id")
    private Long worldId;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "document", nullable = false)
    private Map<String, Object> document;

    /** Key of the small preview picture in the map file storage; null before the first preview. */
    @Column(name = "preview_key", length = 80)
    private String previewKey;

    @Version
    @Column(name = "version", nullable = false)
    private Long version;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @Column(name = "published_at")
    private Instant publishedAt;

    public boolean isDraft() {
        return status == MapStatus.DRAFT;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getOwnerId() {
        return ownerId;
    }

    public void setOwnerId(Long ownerId) {
        this.ownerId = ownerId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public MapType getType() {
        return type;
    }

    public void setType(MapType type) {
        this.type = type;
    }

    public MapStatus getStatus() {
        return status;
    }

    public void setStatus(MapStatus status) {
        this.status = status;
    }

    public Long getDraftOfId() {
        return draftOfId;
    }

    public void setDraftOfId(Long draftOfId) {
        this.draftOfId = draftOfId;
    }

    public Long getPlaceId() {
        return placeId;
    }

    public void setPlaceId(Long placeId) {
        this.placeId = placeId;
    }

    public Long getWorldId() {
        return worldId;
    }

    public void setWorldId(Long worldId) {
        this.worldId = worldId;
    }

    public Long getSourceMapId() {
        return sourceMapId;
    }

    public void setSourceMapId(Long sourceMapId) {
        this.sourceMapId = sourceMapId;
    }

    public String getSourceElementId() {
        return sourceElementId;
    }

    public void setSourceElementId(String sourceElementId) {
        this.sourceElementId = sourceElementId;
    }

    public Map<String, Object> getDocument() {
        return document;
    }

    public void setDocument(Map<String, Object> document) {
        this.document = document;
    }

    public String getPreviewKey() {
        return previewKey;
    }

    public void setPreviewKey(String previewKey) {
        this.previewKey = previewKey;
    }

    public Long getVersion() {
        return version;
    }

    public void setVersion(Long version) {
        this.version = version;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(Instant updatedAt) {
        this.updatedAt = updatedAt;
    }

    public Instant getPublishedAt() {
        return publishedAt;
    }

    public void setPublishedAt(Instant publishedAt) {
        this.publishedAt = publishedAt;
    }
}
