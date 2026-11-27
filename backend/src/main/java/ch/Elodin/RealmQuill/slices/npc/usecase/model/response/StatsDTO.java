package ch.Elodin.RealmQuill.slices.npc.usecase.model.response;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class StatsDTO {
    private int strength;
    private int dexterity;
    private int constitution;
    private int intelligence;
    private int wisdom;
    private int charisma;
}
