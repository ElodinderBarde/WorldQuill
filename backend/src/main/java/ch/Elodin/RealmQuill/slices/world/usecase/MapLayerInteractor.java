package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.slices.world.entity.MapLayer;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.MapLayerRequest;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Layers of the map of the current user: list, create, rename, remove. Removing a layer keeps its markers and zones;
 * they have no layer afterwards (foreign key ON DELETE SET NULL).
 */
@Service
public class MapLayerInteractor {

    static final int MAX_NAME_LENGTH = 40;

    private final MapLayerGateway gateway;

    public MapLayerInteractor(MapLayerGateway gateway) {
        this.gateway = gateway;
    }

    @Transactional(readOnly = true)
    public List<MapLayer> list() {
        return gateway.findAllSorted();
    }

    @Transactional
    public MapLayer create(MapLayerRequest request) {
        final MapLayer layer = new MapLayer();
        apply(layer, request);
        return gateway.save(layer);
    }

    @Transactional
    public MapLayer update(int layerId, MapLayerRequest request) {
        return gateway.modify(layerId, layer -> apply(layer, request));
    }

    @Transactional
    public void delete(int layerId) {
        gateway.delete(gateway.getById(layerId));
    }

    private void apply(MapLayer layer, MapLayerRequest request) {
        final String name = validName(request.name());
        gateway.findByName(name)
                .filter(other -> other.getId() != layer.getId())
                .ifPresent(other -> {
                    throw new IllegalArgumentException("Eine Ebene mit dem Namen \"" + name + "\" gibt es schon.");
                });
        layer.setName(name);
    }

    static String validName(String name) {
        final String trimmed = name == null ? "" : name.trim();
        if (trimmed.isEmpty()) {
            throw new IllegalArgumentException("Die Ebene braucht einen Namen.");
        }
        if (trimmed.length() > MAX_NAME_LENGTH) {
            throw new IllegalArgumentException("Der Name ist laenger als " + MAX_NAME_LENGTH + " Zeichen.");
        }
        return trimmed;
    }
}
