package ch.Elodin.RealmQuill.slices.settlement.usecase;

import ch.Elodin.RealmQuill.slices.settlement.entity.SettlementRule;

import java.util.List;
import java.util.Optional;

public interface SettlementRuleGateway {

    List<SettlementRule> findByOwner(long ownerId);

    Optional<SettlementRule> findById(long id);

    SettlementRule save(SettlementRule rule);

    void delete(SettlementRule rule);
}
