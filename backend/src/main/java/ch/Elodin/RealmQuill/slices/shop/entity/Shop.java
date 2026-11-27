package ch.Elodin.RealmQuill.slices.shop.entity;

import ch.Elodin.RealmQuill.slices.world.entity.Campaign;
import ch.Elodin.RealmQuill.slices.world.entity.Location;
import jakarta.persistence.*;
import lombok.*;

@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "shop")
public class Shop {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "shop_ID")
    private int shopId;
    @Column(name = "name")
    private String name;
    @ManyToOne
    @JoinColumn(name = "shop_type_ID")
    private ShopType shopType;
    @ManyToOne
    @JoinColumn(name = "location_ID")
    private Location location;
    @Column(name = "notes")
    private String notes;
    @ManyToOne
    @JoinColumn(name = "campaign_ID")
    private Campaign campaign;
}
