package ch.Elodin.RealmQuill.slices.mapasset.entity;

import ch.Elodin.RealmQuill.slices.map.entity.MapType;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.EnumSet;
import java.util.Set;

/**
 * Asset of the library: the picture of a stamp, a texture or a brush tip. The asset is the graphic, not the meaning:
 * the building type comes later (phase 4) as its own entity. The logical key stays when the file changes, so maps
 * that use the asset show the new revision.
 */
@Entity @Table(name = "map_asset")
public class MapAsset {

    public static final int MAX_NAME_LENGTH = 80;
    public static final int MAX_STYLE_LENGTH = 40;

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "logical_key", nullable = false, updatable = false, length = 80)
    private String logicalKey;

    /** Null = system asset, shipped with the application. */
    @Column(name = "owner_id", updatable = false)
    private Long ownerId;

    @Column(name = "name", nullable = false, length = MAX_NAME_LENGTH)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(name = "section", nullable = false, length = 20)
    private AssetSection section;

    @Column(name = "style", nullable = false, length = MAX_STYLE_LENGTH)
    private String style;

    /** Smallest and largest size on the map, in meters (longer side). A palace never gets the size of a hut. */
    @Column(name = "size_min_m", nullable = false)
    private double sizeMinMeters;

    @Column(name = "size_max_m", nullable = false)
    private double sizeMaxMeters;

    /** Footprint in grid cells; gives a PNG its size on the map. */
    @Column(name = "footprint_cells_w", nullable = false)
    private int footprintCellsWide;

    @Column(name = "footprint_cells_h", nullable = false)
    private int footprintCellsHigh;

    /** Only brushes: distance between two stamps of the tip, as part of the tip size. */
    @Column(name = "brush_spacing")
    private Double brushSpacing;

    /** Only brushes: size of a dab without pen pressure, as factor of the brush size (1 at full pressure); null: no dynamics. */
    @Column(name = "brush_pressure_size")
    private Double brushPressureSize;

    /** Only brushes: opacity of a dab without pen pressure, as factor (1 at full pressure); null: no dynamics. */
    @Column(name = "brush_pressure_opacity")
    private Double brushPressureOpacity;

    /** Only system assets: no longer in the manifest. Hidden in the library, still loadable for existing maps. */
    @Column(name = "retired", nullable = false)
    private boolean retired;

    /** Building flag of RealmQuill (shop type of the map markers, e.g. "taverne"); the generation picks stamps by it. */
    @Column(name = "building_flag", length = 40)
    private String buildingFlag;

    /** Subcategory inside the section (e.g. "stuehle"); the library filters by it. */
    @Column(name = "subcategory", length = 40)
    private String subcategory;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "current_revision_id")
    private MapAssetRevision currentRevision;

    /** Empty = fits every map type. */
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "map_asset_map_type", joinColumns = @JoinColumn(name = "asset_id"))
    @Enumerated(EnumType.STRING)
    @Column(name = "map_type", length = 20)
    private Set<MapType> mapTypes = EnumSet.noneOf(MapType.class);

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "map_asset_biome", joinColumns = @JoinColumn(name = "asset_id"))
    @Enumerated(EnumType.STRING)
    @Column(name = "biome", length = 20)
    private Set<Biome> biomes = EnumSet.noneOf(Biome.class);

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    public boolean isSystemAsset() {
        return ownerId == null;
    }

    public boolean fits(MapType mapType) {
        return mapType == null || mapTypes.isEmpty() || mapTypes.contains(mapType);
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getLogicalKey() {
        return logicalKey;
    }

    public void setLogicalKey(String logicalKey) {
        this.logicalKey = logicalKey;
    }

    public Long getOwnerId() {
        return ownerId;
    }

    public void setOwnerId(Long ownerId) {
        this.ownerId = ownerId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public AssetSection getSection() {
        return section;
    }

    public void setSection(AssetSection section) {
        this.section = section;
    }

    public String getStyle() {
        return style;
    }

    public void setStyle(String style) {
        this.style = style;
    }

    public double getSizeMinMeters() {
        return sizeMinMeters;
    }

    public void setSizeMinMeters(double sizeMinMeters) {
        this.sizeMinMeters = sizeMinMeters;
    }

    public double getSizeMaxMeters() {
        return sizeMaxMeters;
    }

    public void setSizeMaxMeters(double sizeMaxMeters) {
        this.sizeMaxMeters = sizeMaxMeters;
    }

    public int getFootprintCellsWide() {
        return footprintCellsWide;
    }

    public void setFootprintCellsWide(int footprintCellsWide) {
        this.footprintCellsWide = footprintCellsWide;
    }

    public int getFootprintCellsHigh() {
        return footprintCellsHigh;
    }

    public void setFootprintCellsHigh(int footprintCellsHigh) {
        this.footprintCellsHigh = footprintCellsHigh;
    }

    public Double getBrushSpacing() {
        return brushSpacing;
    }

    public void setBrushSpacing(Double brushSpacing) {
        this.brushSpacing = brushSpacing;
    }

    public Double getBrushPressureSize() {
        return brushPressureSize;
    }

    public void setBrushPressureSize(Double brushPressureSize) {
        this.brushPressureSize = brushPressureSize;
    }

    public Double getBrushPressureOpacity() {
        return brushPressureOpacity;
    }

    public void setBrushPressureOpacity(Double brushPressureOpacity) {
        this.brushPressureOpacity = brushPressureOpacity;
    }

    public boolean isRetired() {
        return retired;
    }

    public void setRetired(boolean retired) {
        this.retired = retired;
    }

    public String getBuildingFlag() {
        return buildingFlag;
    }

    public void setBuildingFlag(String buildingFlag) {
        this.buildingFlag = buildingFlag;
    }

    public String getSubcategory() {
        return subcategory;
    }

    public void setSubcategory(String subcategory) {
        this.subcategory = subcategory;
    }

    public MapAssetRevision getCurrentRevision() {
        return currentRevision;
    }

    public void setCurrentRevision(MapAssetRevision currentRevision) {
        this.currentRevision = currentRevision;
    }

    public Set<MapType> getMapTypes() {
        return mapTypes;
    }

    public void setMapTypes(Set<MapType> mapTypes) {
        this.mapTypes = mapTypes;
    }

    public Set<Biome> getBiomes() {
        return biomes;
    }

    public void setBiomes(Set<Biome> biomes) {
        this.biomes = biomes;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }
}
