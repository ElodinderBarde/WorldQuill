package ch.Elodin.RealmQuill.slices.shop.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.slices.item.entity.Item;
import ch.Elodin.RealmQuill.slices.item.usecase.ItemGateway;
import ch.Elodin.RealmQuill.slices.shop.entity.Shop;
import ch.Elodin.RealmQuill.slices.shop.entity.ShopItem;
import ch.Elodin.RealmQuill.slices.shop.usecase.model.response.ShopItemDTO;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class ShopItemInteractorTest {

    private static final int SHOP_ID = 1;
    private static final int ITEM_ID = 100;
    private static final int QUANTITY = 5;

    private ShopItemGateway shopItemGateway;
    private ShopGateway shopGateway;
    private ItemGateway itemGateway;
    private ShopItemInteractor shopItemInteractor;

    @BeforeEach
    void setUp() {
        shopItemGateway = mock(ShopItemGateway.class);
        shopGateway = mock(ShopGateway.class);
        itemGateway = mock(ItemGateway.class);
        shopItemInteractor = new ShopItemInteractor(shopItemGateway, shopGateway, itemGateway);
    }

    @Test
    void addItemsToShop_savesOneShopItemPerRequest() {
        final Shop shop = new Shop();
        shop.setShopId(SHOP_ID);
        final Item item = new Item();
        item.setId(ITEM_ID);
        when(shopGateway.getById(SHOP_ID)).thenReturn(shop);
        when(itemGateway.getById(ITEM_ID)).thenReturn(item);
        when(shopItemGateway.save(any(ShopItem.class))).thenAnswer(call -> call.getArgument(0));

        final List<ShopItem> result = shopItemInteractor.addItemsToShop(List.of(request()));

        assertEquals(1, result.size());
        final ShopItem saved = result.getFirst();
        assertSame(shop, saved.getShop());
        assertSame(item, saved.getItem());
        assertEquals(QUANTITY, saved.getQuantity());
    }

    @Test
    void addItemsToShop_unknownShop_throwsNotFoundAndSavesNothing() {
        when(shopGateway.getById(SHOP_ID)).thenThrow(new NotFoundException("Shop", SHOP_ID));

        assertThrows(NotFoundException.class, () -> shopItemInteractor.addItemsToShop(List.of(request())));
        verify(shopItemGateway, never()).save(any(ShopItem.class));
    }

    private ShopItemDTO request() {
        return new ShopItemDTO(null, SHOP_ID, ITEM_ID, QUANTITY, null, 0.0, null);
    }
}
