package ch.Elodin.RealmQuill.slices.player.usecase.model;

/** Entry of an inventory; itemId null = free text. */
public record InventoryItemDTO(Long id, Integer itemId, String name, String itemType, String rarity, int quantity,
                               String note) {
}
