package ch.Elodin.RealmQuill.slices.item.entity;
import lombok.*;
import jakarta.persistence.*;

import java.math.BigDecimal;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor
@Entity @Table(name = "items")
public class Item {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private int id;
    @Column(name = "item_name")
    private String itemName;
    /** Catalog price in copper pieces (1 GM = 100); null = no price. A user may set an own price (UserItemPrice). */
    @Column(name = "price_copper")
    private Integer priceCopper;
    @Column(name = "item_type")
    private String itemType;
    @Column(name = "rarity")
    private String rarity;
    @Column(name = "source_book")
    private String sourceBook;
    @Column(name = "page_1") private Integer page1;
    @Column(name = "page_2") private Integer page2;
    @Column(name = "page_3") private Integer page3;
    @Column(name = "attunement", columnDefinition = "ENUM('Y','N')")
    private String attunement;
    @Column(name = "description")
    private String description;
    /** Key of an official item (items.json); null for every other item. */
    @Column(name = "srd_key", length = 80)
    private String srdKey;
    @Column(name = "content_hash", length = 64)
    private String contentHash;
    @Column(name = "name_en", length = 80)
    private String nameEn;
    /** Book item: id of the official item with the same rules. Plain id, no relation. */
    @Column(name = "official_ref_id")
    private Integer officialRefId;
    @Column(name = "weight_kg", precision = 9, scale = 2)
    private BigDecimal weightKg;
    /** One line of rule values: category of a magic item, damage, armor class, cost ... */
    @Column(name = "details", length = 300)
    private String details;
    /** User who created the item in the item board (app_users.id); null for official, book and older items. */
    @Column(name = "created_by")
    private Long createdBy;

    /** Origin of the item for the user with the id viewerId. */
    public ItemOrigin originFor(Long viewerId) {
        if (srdKey != null || ch.Elodin.RealmQuill.core.entity.OfficialRules.isOfficial(sourceBook)) {
            return ItemOrigin.OFFICIAL;
        }
        if (createdBy == null) {
            return ItemOrigin.BOOK;
        }
        return createdBy.equals(viewerId) ? ItemOrigin.OWN : ItemOrigin.OTHERS;
    }
}
