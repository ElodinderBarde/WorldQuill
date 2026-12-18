package ch.Elodin.RealmQuill.slices.map.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/**
 * Picture of one layer of a live map (or of its background) in the map file storage. The place map of the world
 * slice stacks the pictures by sortOrder. layerKey: id of the layer in the document, "background" for the ground.
 * mapVersion: version of the draft document the editor rendered before publishing; null for pictures of a live map.
 */
@Entity @Table(name = "drawn_map_render_layer")
public class DrawnMapRenderLayer {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "map_id", nullable = false, updatable = false)
    private Long mapId;

    @Column(name = "layer_key", nullable = false, length = 64)
    private String layerKey;

    @Column(name = "name", nullable = false, length = 120)
    private String name;

    @Column(name = "kind", nullable = false, length = 20)
    private String kind;

    @Column(name = "level", nullable = false)
    private int level;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder;

    @Column(name = "hidden_by_default", nullable = false)
    private boolean hiddenByDefault;

    @Column(name = "file_key", nullable = false, length = 80)
    private String fileKey;

    @Column(name = "map_version")
    private Long mapVersion;

    public Long getId() {
        return id;
    }

    public Long getMapId() {
        return mapId;
    }

    public void setMapId(Long mapId) {
        this.mapId = mapId;
    }

    public String getLayerKey() {
        return layerKey;
    }

    public void setLayerKey(String layerKey) {
        this.layerKey = layerKey;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getKind() {
        return kind;
    }

    public void setKind(String kind) {
        this.kind = kind;
    }

    public int getLevel() {
        return level;
    }

    public void setLevel(int level) {
        this.level = level;
    }

    public int getSortOrder() {
        return sortOrder;
    }

    public void setSortOrder(int sortOrder) {
        this.sortOrder = sortOrder;
    }

    public boolean isHiddenByDefault() {
        return hiddenByDefault;
    }

    public void setHiddenByDefault(boolean hiddenByDefault) {
        this.hiddenByDefault = hiddenByDefault;
    }

    public String getFileKey() {
        return fileKey;
    }

    public void setFileKey(String fileKey) {
        this.fileKey = fileKey;
    }

    public Long getMapVersion() {
        return mapVersion;
    }

    public void setMapVersion(Long mapVersion) {
        this.mapVersion = mapVersion;
    }
}
