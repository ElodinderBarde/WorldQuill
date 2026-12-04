package ch.Elodin.RealmQuill.slices.rules.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.rules.entity.OfficialRuleEntry;

/** Persistence port for one table of the official rules. */
public interface OfficialRuleGateway<E extends OfficialRuleEntry> extends EntityGateway<E, Integer> {
}
