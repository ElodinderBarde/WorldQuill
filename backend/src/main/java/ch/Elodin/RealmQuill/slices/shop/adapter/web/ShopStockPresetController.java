package ch.Elodin.RealmQuill.slices.shop.adapter.web;

import ch.Elodin.RealmQuill.slices.shop.entity.StockPreset;
import ch.Elodin.RealmQuill.slices.shop.usecase.ShopStockInteractor;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Stock presets for the preset choice on the shop page. */
@RestController
@RequestMapping("/api/shop-stock-presets")
public class ShopStockPresetController {

    private final ShopStockInteractor stockInteractor;

    public ShopStockPresetController(ShopStockInteractor stockInteractor) {
        this.stockInteractor = stockInteractor;
    }

    @GetMapping
    public List<StockPreset> presets() {
        return stockInteractor.presets();
    }
}
