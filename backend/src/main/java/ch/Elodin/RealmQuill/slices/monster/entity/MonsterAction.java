package ch.Elodin.RealmQuill.slices.monster.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Trait or action of a stat block. Empty name: introduction of the section (for example legendary actions). */
@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "monster_action")
public class MonsterAction {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @Column(name = "monster_id", nullable = false)
    private Integer monsterId;

    @Enumerated(EnumType.STRING)
    @Column(name = "section", nullable = false, length = 20)
    private ActionSection section;

    @Column(name = "position", nullable = false)
    private int position;

    @Column(name = "name", nullable = false, length = 120)
    private String name;

    @Column(name = "description", nullable = false, columnDefinition = "TEXT")
    private String description;
}
