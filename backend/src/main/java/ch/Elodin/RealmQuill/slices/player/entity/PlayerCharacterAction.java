package ch.Elodin.RealmQuill.slices.player.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.TenantId;

/** One attack or action in the overview of a player character. */
@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "player_character_action")
public class PlayerCharacterAction {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @TenantId
    @JsonIgnore
    @Column(name = "owner_id", nullable = false, updatable = false)
    private Long ownerId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "character_id")
    private PlayerCharacter character;

    @Column(name = "position", nullable = false)
    private int position;

    @Enumerated(EnumType.STRING)
    @Column(name = "kind", nullable = false)
    private ActionKind kind;

    @Column(name = "name", nullable = false)
    private String name;

    @Column(name = "attack_bonus")
    private Integer attackBonus;

    @Column(name = "damage_dice")
    private String damageDice;

    @Enumerated(EnumType.STRING)
    @Column(name = "damage_type")
    private DamageType damageType;
}
