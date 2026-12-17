package ch.Elodin.RealmQuill.slices.world.entity;

import ch.Elodin.RealmQuill.slices.item.entity.Item;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.TenantId;

/**
 * An item at a marker of a map, for example a hidden object or a find spot. Only the game master sees it.
 * LAZY relations: the marker graph is near the join limit of MySQL (61 tables).
 */
@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "map_marker_item")
public class MapMarkerItem {

    public static final int MAX_NOTE_LENGTH = 200;
    public static final int MAX_QUANTITY = 999;

    // Owner (app_users.id). Hibernate fills it on insert and restricts every query to the current user.
    @TenantId
    @JsonIgnore
    @Column(name = "owner_id", nullable = false, updatable = false)
    private Long ownerId;
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private int id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "marker_id", nullable = false)
    private MapMarker marker;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "item_id", nullable = false)
    private Item item;
    @Column(name = "quantity", nullable = false)
    private int quantity = 1;
    /** Where exactly or how hidden, for example "unter der losen Diele". */
    @Column(name = "note", length = MAX_NOTE_LENGTH)
    private String note;
}
