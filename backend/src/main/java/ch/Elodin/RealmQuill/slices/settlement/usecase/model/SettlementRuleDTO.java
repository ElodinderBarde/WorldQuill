package ch.Elodin.RealmQuill.slices.settlement.usecase.model;

import ch.Elodin.RealmQuill.slices.settlement.entity.RuleCondition;
import ch.Elodin.RealmQuill.slices.settlement.entity.RuleMode;
import ch.Elodin.RealmQuill.slices.settlement.entity.ShopRequirement;

import java.time.Instant;
import java.util.List;

public record SettlementRuleDTO(long id, Long worldId, String name, boolean active, RuleMode mode, int priority,
                                List<RuleCondition> conditions, List<ShopRequirement> shopRequirements,
                                String specialNote, long version, Instant updatedAt) {
}
