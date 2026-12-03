package ch.Elodin.RealmQuill.slices.combat.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.TenantId;

/** Category of encounters, for example "Strasse" or "Dungeon"; optional for an encounter. */
@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "encounter_category")
public class EncounterCategory {

    // Owner (app_users.id). Hibernate fills it on insert and restricts every query to the current user.
    @TenantId
    @JsonIgnore
    @Column(name = "owner_id", nullable = false, updatable = false)
    private Long ownerId;
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private int id;
    @Column(name = "name", nullable = false, length = 60)
    private String name;
}
