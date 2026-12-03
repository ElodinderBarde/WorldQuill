package ch.Elodin.RealmQuill.slices.reputation.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.TenantId;

/** Position of a clan or faction node in the relation graph, chosen by the user. Exactly one of clanId and factionId is set. */
@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "relation_graph_position")
public class RelationGraphPosition {

    // Owner (app_users.id). Hibernate fills it on insert and restricts every query to the current user.
    @TenantId
    @JsonIgnore
    @Column(name = "owner_id", nullable = false, updatable = false)
    private Long ownerId;

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private int id;

    @Column(name = "clan_id", updatable = false)
    private Integer clanId;

    @Column(name = "faction_id", updatable = false)
    private Integer factionId;

    @Column(name = "x", nullable = false)
    private double x;

    @Column(name = "y", nullable = false)
    private double y;
}
