package ch.Elodin.RealmQuill.slices.shop.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import org.hibernate.annotations.TenantId;
import jakarta.persistence.*;
import lombok.*;

@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "shop_relations")
public class ShopRelations {

    // Owner (app_users.id), taken from the parent row by migration V7. Hibernate fills it on insert
    // and restricts every query to the current user, like owner_id of the world tables (V5).
    @TenantId
    @JsonIgnore
    @Column(name = "owner_id", nullable = false, updatable = false)
    private Long ownerId;
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "shop_relations_ID")
    private int id;
    @ManyToOne
    @JoinColumn(name = "shop_ID")
    private Shop shop;
    @ManyToOne
    @JoinColumn(name = "shop_employee_ID", referencedColumnName = "shop_employee_ID")
    private ShopEmployee shopEmployeeRole;
    @ManyToOne
    @JoinColumn(name = "shop_customer_ID", referencedColumnName = "shop_customer_ID")
    private ShopCustomer shopCustomerRole;
}
