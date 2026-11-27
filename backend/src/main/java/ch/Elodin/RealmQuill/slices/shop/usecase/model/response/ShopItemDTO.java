package ch.Elodin.RealmQuill.slices.shop.usecase.model.response;

import ch.Elodin.RealmQuill.slices.item.usecase.model.response.ItemDTO;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class ShopItemDTO {
    private Integer shopItemId;
    private Integer shopId;
    private Integer itemId;
    private Integer quantity;
    private Double specialPrice;
    private Double discount;
    private ItemDTO item;
}
