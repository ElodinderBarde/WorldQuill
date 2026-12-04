package ch.Elodin.RealmQuill.slices.monster.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Stat block of a monster (today only official monsters). Own table and no relation in {@link Monster}: lists of
 * monsters must not load 336 stat blocks, and the Npc graph is near the join limit of MySQL.
 */
@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "monster_stat_block")
public class MonsterStatBlock {

    @Id
    @Column(name = "monster_id")
    private Integer monsterId;

    @Column(name = "creature_type", nullable = false, length = 120)
    private String creatureType;

    @Column(name = "armor_class")
    private Integer armorClass;

    @Column(name = "armor_class_text", nullable = false, length = 60)
    private String armorClassText;

    @Column(name = "hit_points")
    private Integer hitPoints;

    @Column(name = "hit_points_text", nullable = false, length = 160)
    private String hitPointsText;

    @Column(name = "initiative", nullable = false, length = 20)
    private String initiative;

    @Column(name = "speed", nullable = false, length = 120)
    private String speed;

    @Column(name = "skills", nullable = false, length = 200)
    private String skills;

    @Column(name = "resistances", nullable = false, length = 200)
    private String resistances;

    @Column(name = "vulnerabilities", nullable = false, length = 200)
    private String vulnerabilities;

    @Column(name = "immunities", nullable = false, length = 250)
    private String immunities;

    @Column(name = "gear", nullable = false, length = 120)
    private String gear;

    @Column(name = "senses", nullable = false, length = 200)
    private String senses;

    @Column(name = "languages", nullable = false, length = 200)
    private String languages;

    @Column(name = "challenge_text", nullable = false, length = 80)
    private String challengeText;

    @Column(name = "experience")
    private Integer experience;

    /** Keys str, dex, con, int, wis, cha. */
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "abilities", nullable = false)
    private Map<String, AbilityScore> abilities = new LinkedHashMap<>();

    /** Creature of a spell: values depend on the caster, no challenge rating. */
    @Column(name = "summoned", nullable = false)
    private boolean summoned;
}
