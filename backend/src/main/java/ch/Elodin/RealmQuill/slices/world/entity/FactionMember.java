package ch.Elodin.RealmQuill.slices.world.entity;

import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.TenantId;

/** NPC that represents a faction or belongs to it, independent of its clan. */
@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "faction_member")
public class FactionMember {

    // Owner (app_users.id). Hibernate fills it on insert and restricts every query to the current user.
    @TenantId
    @JsonIgnore
    @Column(name = "owner_id", nullable = false, updatable = false)
    private Long ownerId;
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private int id;
    @ManyToOne(optional = false)
    @JoinColumn(name = "faction_id", updatable = false)
    private Faction faction;
    @ManyToOne(optional = false)
    @JoinColumn(name = "npc_id", updatable = false)
    private Npc npc;
    @Enumerated(EnumType.STRING)
    @Column(name = "member_role", nullable = false, length = 20)
    private FactionMemberRole role;
    @Column(name = "title", length = 60)
    private String title;
}
