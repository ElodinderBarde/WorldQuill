package ch.Elodin.RealmQuill.slices.world.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.TenantId;

import java.util.List;

/**
 * What the user hides on one map: layers, sub-groups (layer and symbol), single markers and zones. Exactly one of
 * the map columns is set (like MapMarker); plain ids, no JPA relations (nothing reaches Npc).
 */
@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "map_view_state")
public class MapViewState {

    // Owner (app_users.id). Hibernate fills it on insert and restricts every query to the current user.
    @TenantId
    @JsonIgnore
    @Column(name = "owner_id", nullable = false, updatable = false)
    private Long ownerId;
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;
    @Column(name = "location_id")
    private Integer locationId;
    @Column(name = "campaign_id")
    private Integer campaignId;
    @Column(name = "image_id")
    private Long imageId;
    @Column(name = "drawn_map_id")
    private Long drawnMapId;
    /** Layer keys the user toggled (layer id as text, "none" = without layer). */
    @Convert(converter = FlagListConverter.class)
    @Column(name = "hidden_layers", nullable = false, columnDefinition = "json")
    private List<String> hiddenLayers = List.of();
    /** Hidden sub-groups: "<layer key>|<flag>". */
    @Convert(converter = FlagListConverter.class)
    @Column(name = "hidden_symbols", nullable = false, columnDefinition = "json")
    private List<String> hiddenSymbols = List.of();
    /** Ids of the hidden markers as text. */
    @Convert(converter = FlagListConverter.class)
    @Column(name = "hidden_markers", nullable = false, columnDefinition = "json")
    private List<String> hiddenMarkers = List.of();
    /** Ids of the hidden zones as text. */
    @Convert(converter = FlagListConverter.class)
    @Column(name = "hidden_zones", nullable = false, columnDefinition = "json")
    private List<String> hiddenZones = List.of();
}
