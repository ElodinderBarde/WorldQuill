package ch.Elodin.RealmQuill.slices.quest.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import org.hibernate.annotations.TenantId;

import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import jakarta.persistence.*;
import lombok.*;
@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "quest_npc")
public class QuestNpc {

    // Owner (app_users.id), taken from the parent row by migration V7. Hibernate fills it on insert
    // and restricts every query to the current user, like owner_id of the world tables (V5).
    @TenantId
    @JsonIgnore
    @Column(name = "owner_id", nullable = false, updatable = false)
    private Long ownerId;
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "quest_npc_id")
    private int questNpcId;
    @ManyToOne
    @JoinColumn(name = "npc_id", nullable = false)
    private Npc npc;
    @ManyToOne
    @JoinColumn(name = "quest_id", nullable = false)
    private Quest quest;
    @Column(name = "function")
    private String function;
}