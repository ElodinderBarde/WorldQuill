package ch.Elodin.RealmQuill.slices.world.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.TenantId;

import java.util.List;

/**
 * Zone (area) on a map: a polygon with name, color and opacity, for example a district of a city or a kingdom on
 * the world map. It lies on the same maps as the markers.
 */
@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "map_zone")
public class MapZone implements MapScoped {

    // Owner (app_users.id). Hibernate fills it on insert and restricts every query to the current user.
    @TenantId
    @JsonIgnore
    @Column(name = "owner_id", nullable = false, updatable = false)
    private Long ownerId;
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private int id;
    // Exactly one of location, campaign, imageId and drawnMapId names the map that holds the zone (see MapScope).
    @ManyToOne
    @JoinColumn(name = "location_id")
    private Location location;
    @ManyToOne
    @JoinColumn(name = "campaign_id")
    private Campaign campaign;
    @Column(name = "image_id")
    private Long imageId;
    @Column(name = "drawn_map_id")
    private Long drawnMapId;
    /** Layer of the map that shows or hides it with others; null: no layer. */
    @ManyToOne
    @JoinColumn(name = "layer_id")
    private MapLayer layer;
    @Column(name = "name", nullable = false, length = 60)
    private String name;
    /** Key of the color palette of the frontend (for example "red"). */
    @Column(name = "color", nullable = false, length = 20)
    private String color;
    /** Opacity of the area (0 ... 1); the border is always drawn fully. */
    @Column(name = "opacity", nullable = false)
    private double opacity;
    @Convert(converter = ZonePointsConverter.class)
    @Column(name = "points", nullable = false, columnDefinition = "json")
    private List<ZonePoint> points = List.of();
}
