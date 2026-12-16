package ch.Elodin.RealmQuill.slices.item.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.TenantId;

/**
 * Own name, own rarity and private note of the current user for a catalog item. Null: the catalog value applies
 * (name, rarity) or there is no note. The catalog stays unchanged for all other users.
 */
@Getter @NoArgsConstructor
@Entity @Table(name = "user_item_custom")
public class UserItemCustom {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Owner (app_users.id). Hibernate fills it on insert and restricts every query to the current user.
    @TenantId
    @Column(name = "owner_id", nullable = false, updatable = false)
    private Long ownerId;

    @Column(name = "item_id", nullable = false, updatable = false)
    private int itemId;

    @Column(name = "item_name")
    private String itemName;

    @Column(name = "rarity")
    private String rarity;

    @Column(name = "note", columnDefinition = "TEXT")
    private String note;

    public UserItemCustom(int itemId) {
        this.itemId = itemId;
    }

    /** Own name and rarity; null brings back the catalog value. */
    public void customize(String itemName, String rarity) {
        this.itemName = itemName;
        this.rarity = rarity;
    }

    public void changeNote(String note) {
        this.note = note;
    }

    /** True when the row holds nothing any more and can go. */
    public boolean isEmpty() {
        return itemName == null && rarity == null && note == null;
    }
}
