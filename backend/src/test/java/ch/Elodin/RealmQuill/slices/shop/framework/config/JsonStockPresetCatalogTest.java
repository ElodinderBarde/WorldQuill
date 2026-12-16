package ch.Elodin.RealmQuill.slices.shop.framework.config;

import ch.Elodin.RealmQuill.slices.shop.entity.StockPreset;

import org.junit.jupiter.api.Test;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

/** The stock presets of the resource are complete; every shop type key belongs to one preset only. */
class JsonStockPresetCatalogTest {

    @Test
    void presetsAreCompleteAndShopTypesUnique() {
        final List<StockPreset> presets = new JsonStockPresetCatalog().presets();
        final Set<String> shopTypes = new HashSet<>();

        assertFalse(presets.isEmpty());
        presets.forEach(preset -> {
            assertFalse(preset.items().isEmpty(), preset.key());
            assertTrue(preset.items().stream().allMatch(line -> line.quantity() > 0), preset.key());
            preset.shopTypes().forEach(type -> assertTrue(shopTypes.add(type), "doppelt: " + type));
        });
        assertTrue(presets.stream().anyMatch(preset -> preset.fitsShopType("Einkauf (Diverses)")));
    }
}
