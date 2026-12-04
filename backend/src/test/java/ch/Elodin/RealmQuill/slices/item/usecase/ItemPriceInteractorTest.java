package ch.Elodin.RealmQuill.slices.item.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.slices.item.entity.Item;
import ch.Elodin.RealmQuill.slices.item.entity.UserItemPrice;
import ch.Elodin.RealmQuill.slices.item.usecase.model.ItemPrices;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class ItemPriceInteractorTest {

    private static final int ROPE_ID = 7;
    private static final int TORCH_ID = 8;
    private static final int CATALOG_PRICE = 100;
    private static final int OWN_PRICE = 250;
    private static final int NEW_PRICE = 5;

    private final ItemInteractor items = mock(ItemInteractor.class);
    private final UserItemPriceGateway prices = mock(UserItemPriceGateway.class);
    private final ItemPriceInteractor interactor = new ItemPriceInteractor(items, prices);

    @Test
    void ownPrices_replaceTheCatalogPriceOnlyForTheirItems() {
        when(prices.findAll()).thenReturn(List.of(new UserItemPrice(ROPE_ID, OWN_PRICE)));
        final Item rope = item(ROPE_ID, CATALOG_PRICE);
        final Item torch = item(TORCH_ID, CATALOG_PRICE);
        final Item withoutPrice = item(TORCH_ID + 1, null);

        final ItemPrices own = interactor.ownPrices();

        assertEquals(OWN_PRICE, own.of(rope));
        assertTrue(own.isOwn(rope));
        assertEquals(CATALOG_PRICE, own.of(torch));
        assertFalse(own.isOwn(torch));
        assertNull(own.of(withoutPrice), "no catalog price and no own price");
    }

    @Test
    void setOwnPrice_firstTime_createsTheRow() {
        final Item rope = item(ROPE_ID, CATALOG_PRICE);
        when(items.getReadable(ROPE_ID)).thenReturn(rope);
        when(prices.findByItemId(ROPE_ID)).thenReturn(Optional.empty());
        final ArgumentCaptor<UserItemPrice> saved = ArgumentCaptor.forClass(UserItemPrice.class);

        assertSame(rope, interactor.setOwnPrice(ROPE_ID, OWN_PRICE));

        verify(prices).save(saved.capture());
        assertEquals(ROPE_ID, saved.getValue().getItemId());
        assertEquals(OWN_PRICE, saved.getValue().getPriceCopper());
    }

    @Test
    void setOwnPrice_again_changesTheRow() {
        final UserItemPrice existing = new UserItemPrice(ROPE_ID, OWN_PRICE);
        when(items.getReadable(ROPE_ID)).thenReturn(item(ROPE_ID, CATALOG_PRICE));
        when(prices.findByItemId(ROPE_ID)).thenReturn(Optional.of(existing));

        interactor.setOwnPrice(ROPE_ID, NEW_PRICE);

        verify(prices).save(existing);
        assertEquals(NEW_PRICE, existing.getPriceCopper());
    }

    @Test
    void setOwnPrice_zeroIsAPrice() {
        when(items.getReadable(ROPE_ID)).thenReturn(item(ROPE_ID, CATALOG_PRICE));
        when(prices.findByItemId(ROPE_ID)).thenReturn(Optional.empty());

        interactor.setOwnPrice(ROPE_ID, 0);

        verify(prices).save(any());
    }

    @Test
    void setOwnPrice_negativeOrMissing_isRejected() {
        assertThrows(IllegalArgumentException.class, () -> interactor.setOwnPrice(ROPE_ID, -1));
        assertThrows(IllegalArgumentException.class, () -> interactor.setOwnPrice(ROPE_ID, null));
        verify(prices, never()).save(any());
    }

    @Test
    void setOwnPrice_ofAnItemOfAClosedBook_isNotFound() {
        when(items.getReadable(ROPE_ID)).thenThrow(new NotFoundException("Item", ROPE_ID));

        assertThrows(NotFoundException.class, () -> interactor.setOwnPrice(ROPE_ID, OWN_PRICE));
        verify(prices, never()).save(any());
    }

    @Test
    void resetOwnPrice_deletesTheRow() {
        final UserItemPrice existing = new UserItemPrice(ROPE_ID, OWN_PRICE);
        when(items.getReadable(ROPE_ID)).thenReturn(item(ROPE_ID, CATALOG_PRICE));
        when(prices.findByItemId(ROPE_ID)).thenReturn(Optional.of(existing));

        interactor.resetOwnPrice(ROPE_ID);

        verify(prices).delete(existing);
    }

    @Test
    void resetOwnPrice_withoutOwnPrice_changesNothing() {
        when(items.getReadable(ROPE_ID)).thenReturn(item(ROPE_ID, CATALOG_PRICE));
        when(prices.findByItemId(ROPE_ID)).thenReturn(Optional.empty());

        interactor.resetOwnPrice(ROPE_ID);

        verify(prices, never()).delete(any());
    }

    private static Item item(int id, Integer priceCopper) {
        final Item item = new Item();
        item.setId(id);
        item.setPriceCopper(priceCopper);
        return item;
    }
}
