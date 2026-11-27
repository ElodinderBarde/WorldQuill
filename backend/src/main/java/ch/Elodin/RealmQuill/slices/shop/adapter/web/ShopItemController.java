package ch.Elodin.RealmQuill.slices.shop.adapter.web;

import ch.Elodin.RealmQuill.slices.shop.adapter.mapper.ShopItemMapper;
import ch.Elodin.RealmQuill.slices.shop.usecase.ShopItemInteractor;
import ch.Elodin.RealmQuill.slices.shop.usecase.model.response.ShopItemDTO;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/shopItems")
public class ShopItemController {

    private final ShopItemInteractor shopItemInteractor;
    private final ShopItemMapper shopItemMapper;

    public ShopItemController(ShopItemInteractor shopItemInteractor, ShopItemMapper shopItemMapper) {
        this.shopItemInteractor = shopItemInteractor;
        this.shopItemMapper = shopItemMapper;
    }

    @GetMapping("/shop/{shopId}")
    public ResponseEntity<List<ShopItemDTO>> getItemsByShopId(@PathVariable("shopId") Integer shopId) {
        return ResponseEntity.ok(shopItemMapper.toDTOList(shopItemInteractor.getItemsByShopId(shopId)));
    }

    @PostMapping("/addItems")
    public ResponseEntity<?> addItemsToShop(@RequestBody List<ShopItemDTO> itemsToAdd) {
        try {
            return ResponseEntity.ok(shopItemMapper.toDTOList(shopItemInteractor.addItemsToShop(itemsToAdd)));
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
