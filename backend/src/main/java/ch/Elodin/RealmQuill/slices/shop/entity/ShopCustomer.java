package ch.Elodin.RealmQuill.slices.shop.entity;
import jakarta.persistence.*;
import lombok.*;

@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "shop_customer")
public class ShopCustomer {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "shop_customer_ID")
    private int id;
    @Column(name = "position")
    private String position;
}
