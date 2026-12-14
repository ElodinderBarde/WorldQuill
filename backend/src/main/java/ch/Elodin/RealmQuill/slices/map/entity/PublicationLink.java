package ch.Elodin.RealmQuill.slices.map.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/**
 * What publishing created for one building stamp (elementId) of a live map: the marker on the place map, the shop
 * and whether the shop got its staff. Plain ids: marker and shop belong to other slices and may be deleted there.
 */
@Entity @Table(name = "drawn_map_publication_link")
public class PublicationLink {

    public static final int MAX_HOUSEHOLD_NAME_LENGTH = 80;

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "map_id", nullable = false, updatable = false)
    private Long mapId;

    @Column(name = "element_id", nullable = false, updatable = false, length = 64)
    private String elementId;

    @Column(name = "marker_id")
    private Integer markerId;

    @Column(name = "shop_id")
    private Integer shopId;

    @Column(name = "shop_type_id")
    private Long shopTypeId;

    @Column(name = "staffed", nullable = false)
    private boolean staffed;
    /** Dwelling stamp with a household: its family name; null for every other stamp. */
    @Column(name = "household_name", length = MAX_HOUSEHOLD_NAME_LENGTH)
    private String householdName;

    public PublicationLink() {
    }

    public PublicationLink(Long mapId, String elementId) {
        this.mapId = mapId;
        this.elementId = elementId;
    }

    public Long getId() {
        return id;
    }

    public Long getMapId() {
        return mapId;
    }

    public String getElementId() {
        return elementId;
    }

    public Integer getMarkerId() {
        return markerId;
    }

    public void setMarkerId(Integer markerId) {
        this.markerId = markerId;
    }

    public Integer getShopId() {
        return shopId;
    }

    public void setShopId(Integer shopId) {
        this.shopId = shopId;
    }

    public Long getShopTypeId() {
        return shopTypeId;
    }

    public void setShopTypeId(Long shopTypeId) {
        this.shopTypeId = shopTypeId;
    }

    public boolean isStaffed() {
        return staffed;
    }

    public void setStaffed(boolean staffed) {
        this.staffed = staffed;
    }

    public String getHouseholdName() {
        return householdName;
    }

    public void setHouseholdName(String householdName) {
        this.householdName = householdName;
    }
}
