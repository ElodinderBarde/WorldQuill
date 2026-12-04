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

/** Own price of the current user for a catalog item. It replaces the catalog price for this user only. */
@Getter @NoArgsConstructor
@Entity @Table(name = "user_item_price")
public class UserItemPrice {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Owner (app_users.id). Hibernate fills it on insert and restricts every query to the current user.
    @TenantId
    @Column(name = "owner_id", nullable = false, updatable = false)
    private Long ownerId;

    @Column(name = "item_id", nullable = false, updatable = false)
    private int itemId;

    @Column(name = "price_copper", nullable = false)
    private int priceCopper;

    public UserItemPrice(int itemId, int priceCopper) {
        this.itemId = itemId;
        this.priceCopper = priceCopper;
    }

    public void changePrice(int priceCopper) {
        this.priceCopper = priceCopper;
    }
}
