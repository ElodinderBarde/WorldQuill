package ch.Elodin.RealmQuill.slices.world.usecase.model.request;

import ch.Elodin.RealmQuill.slices.world.entity.ZonePoint;

import java.util.List;

/**
 * Zone on a map. name: 1 ... 60 characters; color: key of the palette (for example "red"); opacity: 0.05 ... 1,
 * null for the default; points: 3 ... 200 corners, x and y as share of the image (0 ... 1); layerId: optional layer
 * of the map.
 */
public record MapZoneRequest(String name, String color, Double opacity, List<ZonePoint> points, Integer layerId) {

    public MapZoneRequest(String name, String color, Double opacity, List<ZonePoint> points) {
        this(name, color, opacity, points, null);
    }
}
