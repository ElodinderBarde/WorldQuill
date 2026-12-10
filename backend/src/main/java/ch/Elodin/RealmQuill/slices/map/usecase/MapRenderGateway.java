package ch.Elodin.RealmQuill.slices.map.usecase;

import ch.Elodin.RealmQuill.slices.map.entity.DrawnMapRenderLayer;

import java.util.Collection;
import java.util.List;
import java.util.Set;

/** Persistence of the layer pictures of live maps. */
public interface MapRenderGateway {

    /** Layers of a map, bottom first. */
    List<DrawnMapRenderLayer> findByMap(long mapId);

    /** Replaces all layers of the map. */
    void replace(long mapId, List<DrawnMapRenderLayer> layers);

    void deleteByMap(long mapId);

    /** The maps among mapIds that have layer pictures. */
    Set<Long> mapsWithLayers(Collection<Long> mapIds);
}
