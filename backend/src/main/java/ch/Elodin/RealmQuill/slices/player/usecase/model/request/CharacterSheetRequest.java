package ch.Elodin.RealmQuill.slices.player.usecase.model.request;

import ch.Elodin.RealmQuill.slices.player.entity.SheetField;
import ch.Elodin.RealmQuill.slices.player.usecase.model.AbilityScores;

import java.util.List;

/**
 * Character sheet filled in by the game master: new character without import, or changes of an existing one.
 * ruleSystem empty = D&D 5e. abilities null = all 10. Names of race, class ... as text, like an import.
 */
public record CharacterSheetRequest(
        String characterName,
        String playerName,
        String ruleSystem,
        String raceName,
        String className,
        String subclassName,
        String genderName,
        String backgroundName,
        Integer level,
        Integer age,
        AbilityScores abilities,
        Integer maxHitPoints,
        Integer armorClass,
        Integer speedFeet,
        Integer initiativeBonus,
        Integer proficiencyBonus,
        Integer passivePerception,
        String avatarUrl,
        List<SheetField> sheetFields) {
}
