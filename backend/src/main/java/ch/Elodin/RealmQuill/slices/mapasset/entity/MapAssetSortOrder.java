package ch.Elodin.RealmQuill.slices.mapasset.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.IdClass;
import jakarta.persistence.Table;

import java.io.Serializable;

/** Place of an asset in the library of one user (drag and drop). */
@Entity @Table(name = "map_asset_sort_order")
@IdClass(MapAssetSortOrder.Key.class)
public class MapAssetSortOrder {

    @Id
    @Column(name = "user_id")
    private Long userId;

    @Id
    @Column(name = "asset_id")
    private Long assetId;

    @Enumerated(EnumType.STRING)
    @Column(name = "section", nullable = false, length = 20)
    private AssetSection section;

    @Column(name = "sort_index", nullable = false)
    private int sortIndex;

    public MapAssetSortOrder(Long userId, Long assetId, AssetSection section, int sortIndex) {
        this.userId = userId;
        this.assetId = assetId;
        this.section = section;
        this.sortIndex = sortIndex;
    }

    /** Composite key (user, asset). */
    public record Key(Long userId, Long assetId) implements Serializable {
        public Key() {
            this(null, null);
        }
    }

    public MapAssetSortOrder() {
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public Long getAssetId() {
        return assetId;
    }

    public void setAssetId(Long assetId) {
        this.assetId = assetId;
    }

    public AssetSection getSection() {
        return section;
    }

    public void setSection(AssetSection section) {
        this.section = section;
    }

    public int getSortIndex() {
        return sortIndex;
    }

    public void setSortIndex(int sortIndex) {
        this.sortIndex = sortIndex;
    }
}
