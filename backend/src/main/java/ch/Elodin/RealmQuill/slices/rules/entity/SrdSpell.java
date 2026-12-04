package ch.Elodin.RealmQuill.slices.rules.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Spell of the official rules. school and classes are English keys (EVOCATION; WIZARD,SORCERER). */
@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "srd_spell")
public class SrdSpell extends OfficialRuleEntry {

    @Column(name = "spell_level", nullable = false)
    private int level;

    @Column(name = "school", nullable = false, length = 20)
    private String school;

    // Comma separated, because a spell has few classes and the list is only shown and filtered as a whole.
    @Column(name = "classes", nullable = false, length = 120)
    private String classes;

    @Column(name = "header", nullable = false, length = 200)
    private String header;

    @Column(name = "casting_time", nullable = false, length = 250)
    private String castingTime;

    @Column(name = "spell_range", nullable = false, length = 60)
    private String range;

    @Column(name = "components", nullable = false, length = 400)
    private String components;

    @Column(name = "duration", nullable = false, length = 100)
    private String duration;

    @Column(name = "concentration", nullable = false)
    private boolean concentration;

    @Column(name = "ritual", nullable = false)
    private boolean ritual;
}
