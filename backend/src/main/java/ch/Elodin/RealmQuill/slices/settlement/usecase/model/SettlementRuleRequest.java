package ch.Elodin.RealmQuill.slices.settlement.usecase.model;

import ch.Elodin.RealmQuill.slices.settlement.entity.RuleCondition;
import ch.Elodin.RealmQuill.slices.settlement.entity.RuleMode;
import ch.Elodin.RealmQuill.slices.settlement.entity.ShopRequirement;

import java.util.List;

/** Create or change a rule. version: only on a change (optimistic lock); null on create. */
public record SettlementRuleRequest(Long worldId, String name, Boolean active, RuleMode mode, Integer priority,
                                    List<RuleCondition> conditions, List<ShopRequirement> shopRequirements,
                                    String specialNote, Long version) {
}
