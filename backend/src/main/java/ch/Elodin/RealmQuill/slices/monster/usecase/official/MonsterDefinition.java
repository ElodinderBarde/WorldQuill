package ch.Elodin.RealmQuill.slices.monster.usecase.official;

import ch.Elodin.RealmQuill.slices.monster.entity.AbilityScore;

import java.util.List;
import java.util.Map;

/** Entry of monsters.json (built by tools/srd). challengeRating null: summoned creature. */
public record MonsterDefinition(String nameDe, String nameEn, String type, Integer armorClass, String armorClassText,
                                Integer hitPoints, String hitPointsText, String initiative, String speed,
                                String skills, String resistances, String vulnerabilities, String immunities,
                                String gear, String senses, String languages, Double challengeRating,
                                String challengeText, Integer experience, Map<String, AbilityScore> abilities,
                                boolean summoned, List<ActionDefinition> actions, int page) {
}
