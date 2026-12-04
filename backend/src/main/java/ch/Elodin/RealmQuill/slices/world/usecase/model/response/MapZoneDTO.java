package ch.Elodin.RealmQuill.slices.world.usecase.model.response;

import ch.Elodin.RealmQuill.slices.world.entity.ZonePoint;

import java.util.List;

public record MapZoneDTO(int id, String name, String color, double opacity, List<ZonePoint> points, Integer layerId) {
}
