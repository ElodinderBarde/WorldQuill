package ch.Elodin.RealmQuill.slices.world.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.TenantId;

/**
 * Layer of the map: a named group of markers and zones (for example "Politik" or "Handel"). It applies to every map
 * of the user; the map shows or hides each layer.
 */
@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "map_layer")
public class MapLayer {

    // Owner (app_users.id). Hibernate fills it on insert and restricts every query to the current user.
    @TenantId
    @JsonIgnore
    @Column(name = "owner_id", nullable = false, updatable = false)
    private Long ownerId;
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private int id;
    @Column(name = "name", nullable = false, length = 40)
    private String name;
    /** The place map hides the layer until the user shows it (layer "Wohnhäuser" of a published map). */
    @Column(name = "hidden_by_default", nullable = false)
    private boolean hiddenByDefault;
}
