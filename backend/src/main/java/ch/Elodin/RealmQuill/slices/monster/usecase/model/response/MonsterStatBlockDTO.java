package ch.Elodin.RealmQuill.slices.monster.usecase.model.response;

import ch.Elodin.RealmQuill.slices.monster.entity.AbilityScore;
import ch.Elodin.RealmQuill.slices.monster.entity.ActionSection;

import java.util.List;
import java.util.Map;

/**
 * Stat block for the view. sourceMonsterId: the monster whose stat block this is (the official twin of a book
 * monster). Empty texts: the line does not exist in the stat block.
 */
public record MonsterStatBlockDTO(int sourceMonsterId, String creatureType, Integer armorClass, String armorClassText,
                                  Integer hitPoints, String hitPointsText, String initiative, String speed,
                                  String skills, String resistances, String vulnerabilities, String immunities,
                                  String gear, String senses, String languages, String challengeText,
                                  Integer experience, Map<String, AbilityScore> abilities, boolean summoned,
                                  List<Action> actions) {

    /** name empty: introduction of the section. */
    public record Action(ActionSection section, String name, String text) {
    }
}
