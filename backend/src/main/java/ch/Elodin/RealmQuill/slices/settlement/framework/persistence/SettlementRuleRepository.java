package ch.Elodin.RealmQuill.slices.settlement.framework.persistence;

import ch.Elodin.RealmQuill.slices.settlement.entity.SettlementRule;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SettlementRuleRepository extends JpaRepository<SettlementRule, Long> {

    List<SettlementRule> findByOwnerId(Long ownerId);
}
