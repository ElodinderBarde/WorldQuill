package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.slices.world.entity.MapZone;
import ch.Elodin.RealmQuill.slices.world.entity.ZonePoint;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.MapScope;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.MapZoneRequest;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/** Zones (areas) on a map (place, world, floor of a shop interior): list, draw, change, remove. */
@Service
public class MapZoneInteractor {

    static final int MAX_NAME_LENGTH = 60;
    static final int MIN_POINTS = 3;
    static final int MAX_POINTS = 200;
    static final double DEFAULT_OPACITY = 0.35;
    /** Below this value the area is not visible any more; the border alone is not a zone. */
    static final double MIN_OPACITY = 0.05;
    private static final double MAX_OPACITY = 1.0;

    private final MapZoneGateway zoneGateway;
    private final MapScopes mapScopes;

    public MapZoneInteractor(MapZoneGateway zoneGateway, MapScopes mapScopes) {
        this.zoneGateway = zoneGateway;
        this.mapScopes = mapScopes;
    }

    @Transactional(readOnly = true)
    public List<MapZone> list(MapScope scope) {
        mapScopes.requireVisible(scope);
        return zoneGateway.findOn(scope);
    }

    @Transactional
    public MapZone create(MapScope scope, MapZoneRequest request) {
        final MapZone zone = new MapZone();
        mapScopes.assign(scope, zone);
        apply(zone, request);
        return zoneGateway.save(zone);
    }

    @Transactional
    public MapZone update(int zoneId, MapZoneRequest request) {
        return zoneGateway.modify(zoneId, zone -> apply(zone, request));
    }

    @Transactional
    public void delete(int zoneId) {
        zoneGateway.delete(zoneGateway.getById(zoneId));
    }

    private void apply(MapZone zone, MapZoneRequest request) {
        zone.setName(validName(request.name()));
        zone.setColor(validColor(request.color()));
        zone.setOpacity(validOpacity(request.opacity()));
        zone.setPoints(validPoints(request.points()));
        zone.setLayer(mapScopes.layer(request.layerId()));
    }

    static String validName(String name) {
        final String trimmed = name == null ? "" : name.trim();
        if (trimmed.isEmpty()) {
            throw new IllegalArgumentException("Das Gebiet braucht einen Namen.");
        }
        if (trimmed.length() > MAX_NAME_LENGTH) {
            throw new IllegalArgumentException("Der Name ist laenger als " + MAX_NAME_LENGTH + " Zeichen.");
        }
        return trimmed;
    }

    static String validColor(String color) {
        final String valid = MapMarkerInteractor.validColor(color);
        if (valid == null) {
            throw new IllegalArgumentException("Das Gebiet braucht eine Farbe.");
        }
        return valid;
    }

    static double validOpacity(Double opacity) {
        if (opacity == null) {
            return DEFAULT_OPACITY;
        }
        if (opacity.isNaN() || opacity < MIN_OPACITY || opacity > MAX_OPACITY) {
            throw new IllegalArgumentException("Die Deckkraft muss zwischen " + MIN_OPACITY + " und 1 liegen.");
        }
        return opacity;
    }

    static List<ZonePoint> validPoints(List<ZonePoint> points) {
        if (points == null || points.size() < MIN_POINTS || points.size() > MAX_POINTS) {
            throw new IllegalArgumentException("Ein Gebiet hat " + MIN_POINTS + " bis " + MAX_POINTS + " Eckpunkte.");
        }
        points.forEach(point -> {
            if (point == null) {
                throw new IllegalArgumentException("Ein Eckpunkt des Gebiets fehlt.");
            }
            MapMarkerInteractor.position(point.x(), "x");
            MapMarkerInteractor.position(point.y(), "y");
        });
        return List.copyOf(points);
    }
}
