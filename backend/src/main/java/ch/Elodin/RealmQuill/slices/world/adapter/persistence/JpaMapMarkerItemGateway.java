package ch.Elodin.RealmQuill.slices.world.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.world.entity.MapMarkerItem;
import ch.Elodin.RealmQuill.slices.world.framework.persistence.MapMarkerItemRepository;
import ch.Elodin.RealmQuill.slices.world.usecase.MapMarkerItemGateway;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class JpaMapMarkerItemGateway extends JpaEntityGateway<MapMarkerItem, Integer> implements MapMarkerItemGateway {

    private final MapMarkerItemRepository repository;

    public JpaMapMarkerItemGateway(MapMarkerItemRepository repository) {
        super(repository, MapMarkerItem.class);
        this.repository = repository;
    }

    @Override
    public List<MapMarkerItem> findByMarker(int markerId) {
        return repository.findByMarkerIdOrderByIdAsc(markerId);
    }

    @Override
    public List<MapMarkerItem> findByItem(int itemId) {
        return repository.findByItemIdOrderByIdAsc(itemId);
    }
}
