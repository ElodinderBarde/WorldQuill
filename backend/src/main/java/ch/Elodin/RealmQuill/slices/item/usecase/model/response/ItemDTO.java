package ch.Elodin.RealmQuill.slices.item.usecase.model.response;
import lombok.*;

import java.math.BigDecimal;

@Getter @Setter @NoArgsConstructor
public class ItemDTO {
    private int id;
    private String name;
    // Prices in copper pieces (1 GM = 100), null = no price. priceCopper: price for the current user (his own price,
    // else the catalog price). In a request (POST) priceCopper is the catalog price of the new item.
    private Integer priceCopper;
    // Read only: catalog price and whether priceCopper is an own price of the current user.
    private Integer catalogPriceCopper;
    private boolean ownPrice;
    private String itemType;
    private String rarity;
    private String sourceBook;
    private Integer page1;
    private Integer page2;
    private Integer page3;
    private String attunement;
    private String description;
    // Read only: rule values of official items (and of book items that the correction links later).
    private String nameEn;
    private BigDecimal weightKg;
    private String details;
    private Integer officialRefId;
    // Read only: the current user has hidden the item (only in the list of the board).
    private boolean hidden;
    // Read only: name and rarity of the catalog, and whether name and rarity above are own values of the current
    // user. A shop list shows the catalog values (no own values there).
    private String catalogName;
    private String catalogRarity;
    private boolean ownName;
    private boolean ownRarity;
    // Read only: private note of the current user; null = none.
    private String note;
    // Read only: OFFICIAL, BOOK, OWN or OTHERS (ItemOrigin); null in shop lists.
    private String origin;
}
