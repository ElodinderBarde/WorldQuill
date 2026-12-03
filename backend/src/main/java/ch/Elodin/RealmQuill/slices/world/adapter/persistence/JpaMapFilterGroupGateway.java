package ch.Elodin.RealmQuill.slices.world.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.world.entity.MapFilterGroup;
import ch.Elodin.RealmQuill.slices.world.framework.persistence.MapFilterGroupRepository;
import ch.Elodin.RealmQuill.slices.world.usecase.MapFilterGroupGateway;

import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;

@Component
public class JpaMapFilterGroupGateway extends JpaEntityGateway<MapFilterGroup, Integer> implements MapFilterGroupGateway {

    private final MapFilterGroupRepository repository;

    public JpaMapFilterGroupGateway(MapFilterGroupRepository repository) {
        super(repository, MapFilterGroup.class);
        this.repository = repository;
    }

    @Override
    public List<MapFilterGroup> findAllSorted() {
        return repository.findAllByOrderByNameAsc();
    }

    @Override
    public Optional<MapFilterGroup> findByName(String name) {
        return repository.findByName(name);
    }
}
