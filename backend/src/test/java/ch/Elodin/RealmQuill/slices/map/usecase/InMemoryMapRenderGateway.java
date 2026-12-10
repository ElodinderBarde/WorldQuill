package ch.Elodin.RealmQuill.slices.map.usecase;

import ch.Elodin.RealmQuill.slices.map.entity.DrawnMapRenderLayer;

import java.util.ArrayList;
import java.util.Collection;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

public class InMemoryMapRenderGateway implements MapRenderGateway {

    private final Map<Long, List<DrawnMapRenderLayer>> layersByMap = new HashMap<>();

    @Override
    public List<DrawnMapRenderLayer> findByMap(long mapId) {
        return List.copyOf(layersByMap.getOrDefault(mapId, List.of()));
    }

    @Override
    public void replace(long mapId, List<DrawnMapRenderLayer> layers) {
        layersByMap.put(mapId, new ArrayList<>(layers));
    }

    @Override
    public void deleteByMap(long mapId) {
        layersByMap.remove(mapId);
    }

    @Override
    public Set<Long> mapsWithLayers(Collection<Long> mapIds) {
        return mapIds.stream().filter(id -> !layersByMap.getOrDefault(id, List.of()).isEmpty()).collect(Collectors.toSet());
    }
}
