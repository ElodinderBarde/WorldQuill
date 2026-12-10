package ch.Elodin.RealmQuill.slices.mapasset.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.time.Instant;

/** One file of an asset. A new file is a new revision; old revisions stay for the history. */
@Entity @Table(name = "map_asset_revision")
public class MapAssetRevision {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "asset_id", nullable = false, updatable = false)
    private MapAsset asset;

    @Column(name = "number", nullable = false, updatable = false)
    private int number;

    @Column(name = "file_key", nullable = false, updatable = false, length = 80)
    private String fileKey;

    @Enumerated(EnumType.STRING)
    @Column(name = "file_type", nullable = false, updatable = false, length = 10)
    private AssetFileType fileType;

    /** Null when the original serves as thumbnail (SVG scales, WebP is not decoded on the server). */
    @Column(name = "thumbnail_key", updatable = false, length = 80)
    private String thumbnailKey;

    /** SHA-256 of the stored file; the seeder compares it to detect a changed system file. */
    @Column(name = "content_hash", nullable = false, updatable = false, length = 64)
    private String contentHash;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public MapAsset getAsset() {
        return asset;
    }

    public void setAsset(MapAsset asset) {
        this.asset = asset;
    }

    public int getNumber() {
        return number;
    }

    public void setNumber(int number) {
        this.number = number;
    }

    public String getFileKey() {
        return fileKey;
    }

    public void setFileKey(String fileKey) {
        this.fileKey = fileKey;
    }

    public AssetFileType getFileType() {
        return fileType;
    }

    public void setFileType(AssetFileType fileType) {
        this.fileType = fileType;
    }

    public String getThumbnailKey() {
        return thumbnailKey;
    }

    public void setThumbnailKey(String thumbnailKey) {
        this.thumbnailKey = thumbnailKey;
    }

    public String getContentHash() {
        return contentHash;
    }

    public void setContentHash(String contentHash) {
        this.contentHash = contentHash;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }
}
