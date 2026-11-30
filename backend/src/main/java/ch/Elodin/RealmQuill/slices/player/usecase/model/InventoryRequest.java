package ch.Elodin.RealmQuill.slices.player.usecase.model;

/**
 * New entry: holder = playerCharacterId or partyId (exactly one); content = itemId or customName.
 * An entry with the same catalog item at the same holder gets the quantity added.
 */
public record InventoryRequest(Long playerCharacterId, Long partyId, Integer itemId, String customName, Integer quantity,
                               String note) {
}
