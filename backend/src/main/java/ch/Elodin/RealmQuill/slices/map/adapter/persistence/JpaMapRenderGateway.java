package ch.Elodin.RealmQuill.slices.map.adapter.persistence;

import ch.Elodin.RealmQuill.slices.map.entity.DrawnMapRenderLayer;
import ch.Elodin.RealmQuill.slices.map.framework.persistence.DrawnMapRenderLayerRepository;
import ch.Elodin.RealmQuill.slices.map.usecase.MapRenderGateway;

import java.util.Collection;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

public class JpaMapRenderGateway implements MapRenderGateway {

    private final DrawnMapRenderLayerRepository layers;

    public JpaMapRenderGateway(DrawnMapRenderLayerRepository layers) {
        this.layers = layers;
    }

    @Override
    public List<DrawnMapRenderLayer> findByMap(long mapId) {
        return layers.findByMapIdOrderBySortOrder(mapId);
    }

    @Override
    public void replace(long mapId, List<DrawnMapRenderLayer> newLayers) {
        layers.deleteByMapId(mapId);
        layers.saveAll(newLayers);
    }

    @Override
    public void deleteByMap(long mapId) {
        layers.deleteByMapId(mapId);
    }

    @Override
    public Set<Long> mapsWithLayers(Collection<Long> mapIds) {
        return mapIds.isEmpty() ? Set.of() : new HashSet<>(layers.findMapIdsWithLayers(mapIds));
    }
}
