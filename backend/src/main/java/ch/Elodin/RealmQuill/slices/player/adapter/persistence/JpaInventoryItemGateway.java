package ch.Elodin.RealmQuill.slices.player.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.player.entity.InventoryItem;
import ch.Elodin.RealmQuill.slices.player.framework.persistence.InventoryItemRepository;
import ch.Elodin.RealmQuill.slices.player.usecase.InventoryItemGateway;

import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class JpaInventoryItemGateway extends JpaEntityGateway<InventoryItem, Long> implements InventoryItemGateway {

    private final InventoryItemRepository repository;

    public JpaInventoryItemGateway(InventoryItemRepository repository) {
        super(repository, InventoryItem.class);
        this.repository = repository;
    }

    @Override
    public List<InventoryItem> findByPlayerCharacterId(long playerCharacterId) {
        return repository.findByPlayerCharacterIdOrderByIdAsc(playerCharacterId);
    }

    @Override
    public List<InventoryItem> findByPartyId(long partyId) {
        return repository.findByPartyIdOrderByIdAsc(partyId);
    }
}
