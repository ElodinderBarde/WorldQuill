package ch.Elodin.RealmQuill.slices.shop.usecase.model.response;

/**
 * Numbers of one shop for the shop list. employees and customers count NPCs (a relation that several NPCs share counts
 * once per NPC). itemEntries: rows of the stock with a quantity above 0; itemQuantity: the sum of these quantities.
 */
public record ShopCountsDTO(int shopId, long employees, long customers, long itemEntries, long itemQuantity) {
}
