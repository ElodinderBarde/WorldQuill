package ch.Elodin.RealmQuill.slices.map.usecase.model;

import java.time.Instant;
import java.util.List;
import java.util.Map;

/**
 * Live map of a place for the place map of the world slice. layers: pictures bottom first, empty until the editor
 * rendered them. grid: settings of the first grid layer of the document ({ shape, cellM, color, opacity }) or null.
 */
public record PlaceMapDTO(long id, String name, Instant publishedAt, double widthM, double heightM,
                          List<RenderLayerDTO> layers, Map<String, Object> grid) {
}
