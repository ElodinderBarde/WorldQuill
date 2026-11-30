package ch.Elodin.RealmQuill.slices.player.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.player.entity.InventoryItem;

import java.util.List;

public interface InventoryItemGateway extends EntityGateway<InventoryItem, Long> {

    List<InventoryItem> findByPlayerCharacterId(long playerCharacterId);

    List<InventoryItem> findByPartyId(long partyId);
}
