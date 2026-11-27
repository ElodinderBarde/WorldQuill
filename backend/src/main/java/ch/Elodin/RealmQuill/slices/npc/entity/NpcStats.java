package ch.Elodin.RealmQuill.slices.npc.entity;

import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Armor;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "npc_stats")
public class NpcStats {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private int id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "npc_id", referencedColumnName = "id")
    @JsonIgnore
    private Npc npc;

    @Embedded
    @AttributeOverride(name = "score", column = @Column(name = "strength"))
    private AbilityScore strength;

    @Embedded
    @AttributeOverride(name = "score", column = @Column(name = "dexterity"))
    private AbilityScore dexterity;

    @Embedded
    @AttributeOverride(name = "score", column = @Column(name = "constitution"))
    private AbilityScore constitution;

    @Embedded
    @AttributeOverride(name = "score", column = @Column(name = "intelligence"))
    private AbilityScore intelligence;

    @Embedded
    @AttributeOverride(name = "score", column = @Column(name = "wisdom"))
    private AbilityScore wisdom;

    @Embedded
    @AttributeOverride(name = "score", column = @Column(name = "charisma"))
    private AbilityScore charisma;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "armor_id")
    private Armor armor;


}