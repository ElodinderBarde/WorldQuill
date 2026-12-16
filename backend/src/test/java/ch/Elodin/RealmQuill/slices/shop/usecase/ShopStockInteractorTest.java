package ch.Elodin.RealmQuill.slices.shop.usecase;

import ch.Elodin.RealmQuill.core.usecase.random.RandomSelector;
import ch.Elodin.RealmQuill.slices.item.entity.Item;
import ch.Elodin.RealmQuill.slices.item.usecase.ItemGateway;
import ch.Elodin.RealmQuill.slices.shop.entity.Shop;
import ch.Elodin.RealmQuill.slices.shop.entity.ShopItem;
import ch.Elodin.RealmQuill.slices.shop.entity.StockPreset;

import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.util.List;
import java.util.Random;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.atLeastOnce;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.mockito.ArgumentMatchers.any;

/** A new shop gets the items of the stock preset of its shop type. */
class ShopStockInteractorTest {

    private static final StockPreset TAVERN = new StockPreset("taverne", "Taverne", List.of("taverne"),
            List.of(new StockPreset.Line("Lebensmittel", "Gewöhnlich", 3), new StockPreset.Line("Trank", null, 2)));

    private static Item item(int id, String type, String rarity) {
        final Item item = new Item();
        item.setId(id);
        item.setItemType(type);
        item.setRarity(rarity);
        return item;
    }

    private final ShopGateway shops = mock(ShopGateway.class);
    private final ShopItemGateway shopItems = mock(ShopItemGateway.class);
    private final ShopStockInteractor interactor = new ShopStockInteractor(() -> List.of(TAVERN), shops, shopItems,
            mock(ItemGateway.class), new RandomSelector(new Random(2)));

    @Test
    void theShopGetsFittingItemsInThePresetQuantity() {
        when(shops.getById(5)).thenReturn(new Shop());
        final List<Item> items = List.of(item(1, "lebensmittel", "gewöhnlich"), item(2, "Lebensmittel", "Selten"),
                item(3, "Trank", "Selten"), item(4, "Waffe", null));

        assertEquals(5, interactor.stock(5, "Taverne", items));

        final ArgumentCaptor<ShopItem> saved = ArgumentCaptor.forClass(ShopItem.class);
        verify(shopItems, atLeastOnce()).save(saved.capture());
        assertEquals(List.of(1, 3), saved.getAllValues().stream().map(shopItem -> shopItem.getItem().getId()).toList());
        assertEquals(List.of(3, 2), saved.getAllValues().stream().map(ShopItem::getQuantity).toList());
    }

    @Test
    void aShopTypeWithoutPresetStaysEmpty() {
        assertEquals(0, interactor.stock(5, "Rathaus", List.of(item(1, "Trank", null))));
        verify(shopItems, never()).save(any());
    }
}
