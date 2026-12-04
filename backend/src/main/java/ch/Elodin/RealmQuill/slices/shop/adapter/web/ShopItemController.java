package ch.Elodin.RealmQuill.slices.shop.adapter.web;

import ch.Elodin.RealmQuill.slices.item.usecase.ItemPriceInteractor;
import ch.Elodin.RealmQuill.slices.shop.adapter.mapper.ShopItemMapper;
import ch.Elodin.RealmQuill.slices.shop.usecase.ShopItemInteractor;
import ch.Elodin.RealmQuill.slices.shop.usecase.model.response.ShopItemDTO;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/shop-items")
public class ShopItemController {

    private final ShopItemInteractor shopItemInteractor;
    private final ShopItemMapper shopItemMapper;
    private final ItemPriceInteractor itemPrices;

    public ShopItemController(ShopItemInteractor shopItemInteractor, ShopItemMapper shopItemMapper,
                              ItemPriceInteractor itemPrices) {
        this.shopItemInteractor = shopItemInteractor;
        this.shopItemMapper = shopItemMapper;
        this.itemPrices = itemPrices;
    }

    @GetMapping("/by-shop/{shopId}")
    public ResponseEntity<List<ShopItemDTO>> getItemsByShopId(@PathVariable("shopId") Integer shopId) {
        return ResponseEntity.ok(shopItemMapper.toDTOList(shopItemInteractor.getItemsByShopId(shopId), itemPrices.ownPrices()));
    }

    @PostMapping
    public ResponseEntity<?> addItemsToShop(@RequestBody List<ShopItemDTO> itemsToAdd) {
        try {
            return ResponseEntity.ok(shopItemMapper.toDTOList(shopItemInteractor.addItemsToShop(itemsToAdd),
                    itemPrices.ownPrices()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Fehler beim Hinzufügen von Items: " + e.getMessage());
        }
    }

    @PutMapping("/{shopItemId}/quantity")
    public ResponseEntity<?> updateQuantity(@PathVariable Integer shopItemId, @RequestBody Map<String, Integer> body) {
        shopItemInteractor.updateQuantity(shopItemId, body.get("quantity"));
        return ResponseEntity.ok().build();
    }
}
