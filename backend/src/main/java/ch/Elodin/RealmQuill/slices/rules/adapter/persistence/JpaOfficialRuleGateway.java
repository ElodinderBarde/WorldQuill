package ch.Elodin.RealmQuill.slices.rules.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.rules.entity.OfficialRuleEntry;
import ch.Elodin.RealmQuill.slices.rules.usecase.OfficialRuleGateway;

import org.springframework.data.jpa.repository.JpaRepository;

/** One gateway class for all four tables; RulesConfig creates one instance per table. */
public class JpaOfficialRuleGateway<E extends OfficialRuleEntry> extends JpaEntityGateway<E, Integer>
        implements OfficialRuleGateway<E> {

    public JpaOfficialRuleGateway(JpaRepository<E, Integer> repository, Class<E> entityType) {
        super(repository, entityType);
    }
}
