package ch.Elodin.RealmQuill.slices.item.usecase;

import ch.Elodin.RealmQuill.slices.item.entity.Item;
import ch.Elodin.RealmQuill.slices.item.entity.UserItemPrice;
import ch.Elodin.RealmQuill.slices.item.usecase.model.ItemPrices;

import org.springframework.transaction.annotation.Transactional;

import java.util.stream.Collectors;

/**
 * Own prices: each user sets the price of a catalog item for himself. The catalog price stays for all other users.
 * Prices are in copper pieces; how a world shows them (coins or gold only) is a matter of the display.
 */
public class ItemPriceInteractor {

    private final ItemInteractor items;
    private final UserItemPriceGateway prices;

    public ItemPriceInteractor(ItemInteractor items, UserItemPriceGateway prices) {
        this.items = items;
        this.prices = prices;
    }

    /** The own prices of the current user. */
    public ItemPrices ownPrices() {
        return new ItemPrices(prices.findAll().stream()
                .collect(Collectors.toMap(UserItemPrice::getItemId, UserItemPrice::getPriceCopper)));
    }

    /** Sets or changes the own price of the current user for a visible item. */
    @Transactional
    public Item setOwnPrice(int itemId, Integer priceCopper) {
        if (priceCopper == null || priceCopper < 0) {
            throw new IllegalArgumentException("Der Preis fehlt oder ist negativ.");
        }
        final Item item = items.getReadable(itemId);
        final UserItemPrice price = prices.findByItemId(itemId).orElseGet(() -> new UserItemPrice(itemId, priceCopper));
        price.changePrice(priceCopper);
        prices.save(price);
        return item;
    }

    /** Removes the own price: the catalog price applies again. */
    @Transactional
    public Item resetOwnPrice(int itemId) {
        final Item item = items.getReadable(itemId);
        prices.findByItemId(itemId).ifPresent(prices::delete);
        return item;
    }
}
