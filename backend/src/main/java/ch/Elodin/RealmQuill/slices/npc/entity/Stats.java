package ch.Elodin.RealmQuill.slices.npc.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import org.hibernate.annotations.TenantId;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "npc_stats")
public class Stats {

    // Owner (app_users.id), taken from the parent row by migration V7. Hibernate fills it on insert
    // and restricts every query to the current user, like owner_id of the world tables (V5).
    @TenantId
    @JsonIgnore
    @Column(name = "owner_id", nullable = false, updatable = false)
    private Long ownerId;
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private int id;
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "npc_id", referencedColumnName = "id")
    @JsonIgnore
    private Npc npc;
    @Column(name = "strength")     private int strength ;
    @Column(name = "dexterity")    private int dexterity;
    @Column(name = "constitution") private int constitution;
    @Column(name = "intelligence") private int intelligence;
    @Column(name = "wisdom")       private int wisdom;
    @Column(name = "charisma")     private int charisma;
}
