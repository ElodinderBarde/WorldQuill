package ch.Elodin.RealmQuill.slices.map.usecase;

import ch.Elodin.RealmQuill.slices.map.usecase.model.BuildingAssetDTO;
import ch.Elodin.RealmQuill.slices.map.usecase.model.PublishedBuilding;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * Building stamps of a map document. Only layers on the ground level (0) count: a building in the sewers or on an
 * upper floor gets no marker on the place map. Notes and grid layers hold no buildings.
 */
public final class PublishedBuildings {

    private static final Set<String> BUILDING_LAYER_KINDS = Set.of("TERRAIN", "OBJECTS");
    private static final int GROUND_LEVEL = 0;

    private PublishedBuildings() {
    }

    /** Asset ids of all stamps of the document. */
    public static Set<Long> stampAssetIds(Map<String, Object> document) {
        return stamps(document).map(stamp -> assetId(stamp)).filter(id -> id != null).collect(Collectors.toSet());
    }

    public static List<PublishedBuilding> of(Map<String, Object> document, Map<Long, BuildingAssetDTO> buildingAssets) {
        final Map<?, ?> size = document.get("size") instanceof Map<?, ?> value ? value : Map.of();
        final double width = number(size.get("widthM"));
        final double height = number(size.get("heightM"));
        final List<PublishedBuilding> buildings = new ArrayList<>();
        if (width <= 0 || height <= 0) {
            return buildings;
        }
        stamps(document).forEach(stamp -> {
            final BuildingAssetDTO asset = buildingAssets.get(assetId(stamp));
            if (asset != null && stamp.get("id") instanceof String elementId) {
                buildings.add(new PublishedBuilding(elementId, asset.name(), asset.flag(), share(stamp.get("x"), width),
                        share(stamp.get("y"), height), shopName(stamp)));
            }
        });
        return buildings;
    }

    private static Stream<Map<?, ?>> stamps(Map<String, Object> document) {
        if (!(document.get("layers") instanceof List<?> layers)) {
            return Stream.empty();
        }
        return layers.stream()
                .filter(layer -> layer instanceof Map<?, ?> entry && BUILDING_LAYER_KINDS.contains(entry.get("kind"))
                        && number(entry.get("level")) == GROUND_LEVEL)
                .flatMap(layer -> ((Map<?, ?>) layer).get("elements") instanceof List<?> elements ? elements.stream() : Stream.empty())
                .filter(element -> element instanceof Map<?, ?> entry && "STAMP".equals(entry.get("type")))
                .map(element -> (Map<?, ?>) element);
    }

    /** The editor limits the name; a longer or empty name from an older or edited document counts as no name. */
    private static String shopName(Map<?, ?> stamp) {
        if (!(stamp.get("shopName") instanceof String text)) {
            return null;
        }
        final String name = text.strip();
        return name.isEmpty() || name.length() > PublishedBuilding.MAX_SHOP_NAME_LENGTH ? null : name;
    }

    private static Long assetId(Map<?, ?> stamp) {
        return stamp.get("assetId") instanceof Number number ? number.longValue() : null;
    }

    private static double share(Object meters, double side) {
        return Math.max(0, Math.min(1, number(meters) / side));
    }

    private static double number(Object value) {
        return value instanceof Number number ? number.doubleValue() : 0;
    }
}
