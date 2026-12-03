package ch.Elodin.RealmQuill.slices.combat.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.combat.entity.Encounter;
import ch.Elodin.RealmQuill.slices.combat.framework.persistence.EncounterRepository;
import ch.Elodin.RealmQuill.slices.combat.usecase.EncounterGateway;

import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class JpaEncounterGateway extends JpaEntityGateway<Encounter, Integer> implements EncounterGateway {

    private final EncounterRepository repository;

    public JpaEncounterGateway(EncounterRepository repository) {
        super(repository, Encounter.class);
        this.repository = repository;
    }

    @Override
    public List<Encounter> findAllSorted() {
        return repository.findAllByOrderByNameAsc();
    }
}
