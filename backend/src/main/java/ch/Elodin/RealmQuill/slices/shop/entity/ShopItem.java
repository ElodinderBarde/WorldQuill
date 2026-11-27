package ch.Elodin.RealmQuill.slices.shop.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import org.hibernate.annotations.TenantId;

import ch.Elodin.RealmQuill.slices.item.entity.Item;
import jakarta.persistence.*;
import lombok.*;

@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "shop_items")
public class ShopItem {

    // Owner (app_users.id), taken from the parent row by migration V7. Hibernate fills it on insert
    // and restricts every query to the current user, like owner_id of the world tables (V5).
    @TenantId
    @JsonIgnore
    @Column(name = "owner_id", nullable = false, updatable = false)
    private Long ownerId;
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "shop_item_id")
    private int id;
    @ManyToOne
    @JoinColumn(name = "shop_ID", referencedColumnName = "shop_ID")
    private Shop shop;
    @ManyToOne
    @JoinColumn(name = "itemID", referencedColumnName = "id")
    private Item item;
    @Column(name = "quantity")
    private Integer quantity;
    @Column(name = "special_price")
    private Double specialPrice;
    @Column(name = "discount")
    private Double discount;
}
