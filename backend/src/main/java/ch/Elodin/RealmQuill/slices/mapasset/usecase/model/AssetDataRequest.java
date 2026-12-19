package ch.Elodin.RealmQuill.slices.mapasset.usecase.model;

import ch.Elodin.RealmQuill.slices.map.entity.MapType;
import ch.Elodin.RealmQuill.slices.mapasset.entity.AssetSection;
import ch.Elodin.RealmQuill.slices.mapasset.entity.Biome;

import java.util.Set;

/**
 * Data of an asset, for upload and change. mapTypes empty = all map types. sizes in meters (longer side),
 * footprint in grid cells, brushSpacing only for brushes (part of the tip size), buildingFlag: optional key of a
 * building flag of RealmQuill ("taverne"), so the generation finds a stamp for a shop type. subcategory: optional
 * key inside the section ("stuehle"), for the filter of the library. brushPressureSize, brushPressureOpacity: only
 * brushes, size and opacity factor of a dab without pen pressure (0 ... 1), null: the brush ignores the pressure.
 */
public record AssetDataRequest(String name, AssetSection section, String style, Set<MapType> mapTypes,
                               Set<Biome> biomes, double sizeMinMeters, double sizeMaxMeters, int footprintCellsWide,
                               int footprintCellsHigh, Double brushSpacing, String buildingFlag,
                               String subcategory, Double brushPressureSize, Double brushPressureOpacity) {

    /** Without pressure dynamics. */
    public AssetDataRequest(String name, AssetSection section, String style, Set<MapType> mapTypes, Set<Biome> biomes,
                            double sizeMinMeters, double sizeMaxMeters, int footprintCellsWide, int footprintCellsHigh,
                            Double brushSpacing, String buildingFlag, String subcategory) {
        this(name, section, style, mapTypes, biomes, sizeMinMeters, sizeMaxMeters, footprintCellsWide, footprintCellsHigh,
                brushSpacing, buildingFlag, subcategory, null, null);
    }
}
