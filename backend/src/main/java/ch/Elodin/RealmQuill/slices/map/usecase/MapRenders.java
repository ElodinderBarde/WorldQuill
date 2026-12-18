package ch.Elodin.RealmQuill.slices.map.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.slices.map.entity.DrawnMapRenderLayer;
import ch.Elodin.RealmQuill.slices.map.usecase.model.RenderLayerDTO;
import ch.Elodin.RealmQuill.slices.map.usecase.model.RenderLayerRequest;

import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import java.util.Objects;
import java.util.Set;
import java.util.regex.Pattern;

/**
 * Layer pictures of live maps: rows (MapRenderGateway) and files (MapRenderStore) together. The editor renders one
 * picture per layer before publishing (pictures of the draft) and publishing moves them to the live map; the place
 * map of the world slice stacks them. No ownership checks here: the interactor checks.
 */
public class MapRenders {

    static final int MAX_LAYERS = 40;
    private static final Pattern VALID_KEY = Pattern.compile("[A-Za-z0-9_-]{1,64}");
    private static final int MAX_NAME_LENGTH = 120;
    private static final int MAX_KIND_LENGTH = 20;

    private final MapRenderGateway gateway;
    private final MapRenderStore store;

    public MapRenders(MapRenderGateway gateway, MapRenderStore store) {
        this.gateway = gateway;
        this.store = store;
    }

    /**
     * Replaces all pictures of the map. pictures.get(i) belongs to layers.get(i); the order is bottom first.
     * mapVersion: version of the draft document the pictures show, null for a live map.
     */
    public void replace(long mapId, List<RenderLayerRequest> layers, List<byte[]> pictures, Long mapVersion) {
        validate(layers, pictures);
        final List<DrawnMapRenderLayer> old = gateway.findByMap(mapId);
        final List<DrawnMapRenderLayer> rows = new ArrayList<>();
        for (int index = 0; index < layers.size(); ++index) {
            final DrawnMapRenderLayer row = toRow(mapId, index, layers.get(index), store.store(pictures.get(index)));
            row.setMapVersion(mapVersion);
            rows.add(row);
        }
        gateway.replace(mapId, rows);
        old.forEach(layer -> store.delete(layer.getFileKey()));
    }

    /**
     * Publishing: the pictures of the draft draftId become the pictures of the live map liveId (the same id for a new
     * map), when they show the published version. Otherwise both lose their pictures, because they show an older
     * state; the editor renders them again. Returns true when the live map has current pictures.
     */
    public boolean adopt(long draftId, long liveId, long publishedVersion) {
        final List<DrawnMapRenderLayer> draftLayers = gateway.findByMap(draftId);
        final boolean current = !draftLayers.isEmpty()
                && draftLayers.stream().allMatch(layer -> Objects.equals(layer.getMapVersion(), publishedVersion));
        if (!current) {
            delete(draftId);
            delete(liveId);
            return false;
        }
        final List<DrawnMapRenderLayer> oldLive = draftId == liveId ? List.of() : gateway.findByMap(liveId);
        gateway.deleteByMap(draftId);
        gateway.replace(liveId, draftLayers.stream().map(layer -> liveCopy(layer, liveId)).toList());
        oldLive.forEach(layer -> store.delete(layer.getFileKey()));
        return true;
    }

    public List<RenderLayerDTO> layers(long mapId) {
        return gateway.findByMap(mapId).stream()
                .map(layer -> new RenderLayerDTO(layer.getLayerKey(), layer.getName(), layer.getKind(), layer.getLevel(),
                        layer.isHiddenByDefault()))
                .toList();
    }

    public Picture picture(long mapId, String layerKey) {
        final DrawnMapRenderLayer layer = gateway.findByMap(mapId).stream()
                .filter(candidate -> candidate.getLayerKey().equals(layerKey)).findFirst()
                .orElseThrow(() -> new NotFoundException("Kartenebene", mapId));
        final byte[] content = store.load(layer.getFileKey()).orElseThrow(() -> new NotFoundException("Kartenbild", mapId));
        return new Picture(content, MapRenderStore.contentType(layer.getFileKey()));
    }

    public void delete(long mapId) {
        final List<DrawnMapRenderLayer> old = gateway.findByMap(mapId);
        gateway.deleteByMap(mapId);
        old.forEach(layer -> store.delete(layer.getFileKey()));
    }

    public Set<Long> mapsWithLayers(Collection<Long> mapIds) {
        return gateway.mapsWithLayers(mapIds);
    }

    public record Picture(byte[] content, String contentType) {
    }

    private static void validate(List<RenderLayerRequest> layers, List<byte[]> pictures) {
        if (layers == null || pictures == null || layers.isEmpty() || layers.size() != pictures.size()) {
            throw new IllegalArgumentException("Jede Kartenebene braucht genau ein Bild.");
        }
        if (layers.size() > MAX_LAYERS) {
            throw new IllegalArgumentException("Eine Karte hat höchstens " + MAX_LAYERS + " Ebenenbilder.");
        }
        if (layers.stream().map(RenderLayerRequest::key).distinct().count() != layers.size()) {
            throw new IllegalArgumentException("Jede Kartenebene darf nur einmal vorkommen.");
        }
        layers.forEach(MapRenders::validate);
    }

    private static void validate(RenderLayerRequest layer) {
        if (layer.key() == null || !VALID_KEY.matcher(layer.key()).matches()) {
            throw new IllegalArgumentException("Ungültige Kennung einer Kartenebene.");
        }
        if (layer.kind() == null || layer.kind().isBlank() || layer.kind().length() > MAX_KIND_LENGTH) {
            throw new IllegalArgumentException("Ungültige Art einer Kartenebene.");
        }
    }

    /** Same picture file, new row: the map id of a row does not change. */
    private static DrawnMapRenderLayer liveCopy(DrawnMapRenderLayer layer, long liveId) {
        final DrawnMapRenderLayer row = new DrawnMapRenderLayer();
        row.setMapId(liveId);
        row.setLayerKey(layer.getLayerKey());
        row.setName(layer.getName());
        row.setKind(layer.getKind());
        row.setLevel(layer.getLevel());
        row.setSortOrder(layer.getSortOrder());
        row.setHiddenByDefault(layer.isHiddenByDefault());
        row.setFileKey(layer.getFileKey());
        return row;
    }

    private static DrawnMapRenderLayer toRow(long mapId, int index, RenderLayerRequest request, String fileKey) {
        final DrawnMapRenderLayer row = new DrawnMapRenderLayer();
        row.setMapId(mapId);
        row.setLayerKey(request.key());
        final String name = request.name() == null || request.name().isBlank() ? request.key() : request.name().strip();
        row.setName(name.length() > MAX_NAME_LENGTH ? name.substring(0, MAX_NAME_LENGTH) : name);
        row.setKind(request.kind());
        row.setLevel(request.level());
        row.setSortOrder(index);
        row.setHiddenByDefault(request.hiddenByDefault());
        row.setFileKey(fileKey);
        return row;
    }
}
