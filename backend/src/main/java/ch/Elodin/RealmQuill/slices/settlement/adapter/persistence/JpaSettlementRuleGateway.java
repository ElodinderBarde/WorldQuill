package ch.Elodin.RealmQuill.slices.settlement.adapter.persistence;

import ch.Elodin.RealmQuill.slices.settlement.entity.SettlementRule;
import ch.Elodin.RealmQuill.slices.settlement.framework.persistence.SettlementRuleRepository;
import ch.Elodin.RealmQuill.slices.settlement.usecase.SettlementRuleGateway;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;

@Component
public class JpaSettlementRuleGateway implements SettlementRuleGateway {

    private final SettlementRuleRepository rules;

    public JpaSettlementRuleGateway(SettlementRuleRepository rules) {
        this.rules = rules;
    }

    @Override
    public List<SettlementRule> findByOwner(long ownerId) {
        return rules.findByOwnerId(ownerId);
    }

    @Override
    public Optional<SettlementRule> findById(long id) {
        return rules.findById(id);
    }

    @Override
    public SettlementRule save(SettlementRule rule) {
        // saveAndFlush: the new @Version is in the answer.
        return rules.saveAndFlush(rule);
    }

    @Override
    public void delete(SettlementRule rule) {
        rules.delete(rule);
    }
}
