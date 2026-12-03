package ch.Elodin.RealmQuill.slices.combat.entity;

import ch.Elodin.RealmQuill.slices.quest.entity.Quest;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.TenantId;

import java.util.List;

/** Prepared encounter: waves of monster groups, optionally in a category and linked to a quest. */
@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "encounter")
public class Encounter {

    // Owner (app_users.id). Hibernate fills it on insert and restricts every query to the current user.
    @TenantId
    @JsonIgnore
    @Column(name = "owner_id", nullable = false, updatable = false)
    private Long ownerId;
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private int id;
    @Column(name = "name", nullable = false, length = 80)
    private String name;
    @ManyToOne
    @JoinColumn(name = "category_id")
    private EncounterCategory category;
    @ManyToOne
    @JoinColumn(name = "quest_id")
    private Quest quest;
    @Convert(converter = EncounterWavesConverter.class)
    @Column(name = "waves", nullable = false, columnDefinition = "json")
    private List<EncounterWave> waves = List.of();
}
