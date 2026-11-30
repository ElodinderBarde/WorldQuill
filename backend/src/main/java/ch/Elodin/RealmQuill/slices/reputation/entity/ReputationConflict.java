package ch.Elodin.RealmQuill.slices.reputation.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import org.hibernate.annotations.TenantId;

import ch.Elodin.RealmQuill.slices.clan.entity.Clan;
import jakarta.persistence.*;
import lombok.*;

@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "reputation_conflict")
public class ReputationConflict {

    // Owner (app_users.id), taken from the parent row by migration V7. Hibernate fills it on insert
    // and restricts every query to the current user, like owner_id of the world tables (V5).
    @TenantId
    @JsonIgnore
    @Column(name = "owner_id", nullable = false, updatable = false)
    private Long ownerId;
    @EmbeddedId
    private ReputationConflictKey id;
    @ManyToOne
    @MapsId("sourceClanId")
    @JoinColumn(name = "source_clan_id")
    private Clan sourceClan;
    @ManyToOne
    @MapsId("targetClanId")
    @JoinColumn(name = "target_clan_id")
    private Clan targetClan;
    @Column(name = "conflict_type")
    private String conflictType;
    @Column(name = "notes")
    private String notes;
    // Relation for the reputation rules (V9); conflict_type keeps the old free text.
    @Enumerated(EnumType.STRING)
    @Column(name = "relation", nullable = false)
    private ClanRelation relation = ClanRelation.NEUTRAL;
}
