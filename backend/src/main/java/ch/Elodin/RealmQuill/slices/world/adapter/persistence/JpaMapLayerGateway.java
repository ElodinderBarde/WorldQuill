package ch.Elodin.RealmQuill.slices.world.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.world.entity.MapLayer;
import ch.Elodin.RealmQuill.slices.world.framework.persistence.MapLayerRepository;
import ch.Elodin.RealmQuill.slices.world.usecase.MapLayerGateway;

import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;

@Component
public class JpaMapLayerGateway extends JpaEntityGateway<MapLayer, Integer> implements MapLayerGateway {

    private final MapLayerRepository repository;

    public JpaMapLayerGateway(MapLayerRepository repository) {
        super(repository, MapLayer.class);
        this.repository = repository;
    }

    @Override
    public List<MapLayer> findAllSorted() {
        return repository.findAllByOrderByNameAsc();
    }

    @Override
    public Optional<MapLayer> findByName(String name) {
        return repository.findByName(name);
    }
}
