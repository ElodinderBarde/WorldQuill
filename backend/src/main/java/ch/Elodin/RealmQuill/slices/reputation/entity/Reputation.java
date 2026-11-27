package ch.Elodin.RealmQuill.slices.reputation.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import org.hibernate.annotations.TenantId;

import ch.Elodin.RealmQuill.slices.clan.entity.Clan;
import ch.Elodin.RealmQuill.slices.world.entity.Location;
import jakarta.persistence.*;
import lombok.*;

@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "reputation")
public class Reputation {

    // Owner (app_users.id), taken from the parent row by migration V7. Hibernate fills it on insert
    // and restricts every query to the current user, like owner_id of the world tables (V5).
    @TenantId
    @JsonIgnore
    @Column(name = "owner_id", nullable = false, updatable = false)
    private Long ownerId;
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private int id;
    @Column(name = "faction")
    private String faction;
    @Column(name = "amount")
    private int amount;
    @ManyToOne
    @JoinColumn(name = "location_ID")
    private Location location;
    @ManyToOne
    @JoinColumn(name = "fk_clan_ID")
    private Clan clan;
}
