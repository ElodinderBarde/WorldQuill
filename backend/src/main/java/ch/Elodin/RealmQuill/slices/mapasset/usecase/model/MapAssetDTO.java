package ch.Elodin.RealmQuill.slices.mapasset.usecase.model;

import ch.Elodin.RealmQuill.slices.map.entity.MapType;
import ch.Elodin.RealmQuill.slices.mapasset.entity.AssetFileType;
import ch.Elodin.RealmQuill.slices.mapasset.entity.AssetSection;
import ch.Elodin.RealmQuill.slices.mapasset.entity.Biome;

import java.util.Set;

/**
 * Asset of the library. revision: number of the current file; the client puts it into the file URL, so a new
 * revision is never served from the browser cache. own: the user may change and delete it.
 */
public record MapAssetDTO(long id, String key, String name, AssetSection section, String style, Set<MapType> mapTypes,
                          Set<Biome> biomes, double sizeMinMeters, double sizeMaxMeters, int footprintCellsWide,
                          int footprintCellsHigh, Double brushSpacing, String buildingFlag, String subcategory, AssetFileType fileType, int revision,
                          boolean hasThumbnail, boolean own, Double brushPressureSize, Double brushPressureOpacity) {
}
