package ch.Elodin.RealmQuill.slices.combat.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.combat.entity.EncounterCategory;
import ch.Elodin.RealmQuill.slices.combat.framework.persistence.EncounterCategoryRepository;
import ch.Elodin.RealmQuill.slices.combat.usecase.EncounterCategoryGateway;

import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;

@Component
public class JpaEncounterCategoryGateway extends JpaEntityGateway<EncounterCategory, Integer>
        implements EncounterCategoryGateway {

    private final EncounterCategoryRepository repository;

    public JpaEncounterCategoryGateway(EncounterCategoryRepository repository) {
        super(repository, EncounterCategory.class);
        this.repository = repository;
    }

    @Override
    public List<EncounterCategory> findAllSorted() {
        return repository.findAllByOrderByNameAsc();
    }

    @Override
    public Optional<EncounterCategory> findByName(String name) {
        return repository.findByName(name);
    }
}
