package ch.Elodin.RealmQuill.slices.shop.entity;
import jakarta.persistence.*;
import lombok.*;

/**
 * Position of an employee in a shop (table shop_employee, since V66 the only catalog of positions).
 * ownerId null: global position of all users, only an admin changes it. Otherwise: own position of this user.
 * No @TenantId: the global rows must stay visible to every user; the queries filter the owner explicitly.
 */
@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "shop_employee")
public class ShopEmployee {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "shop_employee_ID")
    private int id;
    @Column(name = "position")
    private String position;
    @Column(name = "owner_id")
    private Long ownerId;

    public boolean isGlobal() {
        return ownerId == null;
    }

    /** Global positions are visible to all users, own positions only to their owner. */
    public boolean isVisibleTo(long userId) {
        return isGlobal() || ownerId == userId;
    }
}
