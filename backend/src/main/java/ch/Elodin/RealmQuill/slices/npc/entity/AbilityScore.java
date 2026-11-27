package ch.Elodin.RealmQuill.slices.npc.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import jakarta.persistence.Transient;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@Embeddable
public class AbilityScore {

    @Column(name = "score")
    private int score;

    public AbilityScore(int score) {
        this.score = score;
    }

    @Transient
    public int modifier() {
        return Math.floorDiv(score - 10, 2);
    }


    public int getAbillityScore() {
        return score;
    }
}