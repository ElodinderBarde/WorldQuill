package ch.Elodin.RealmQuill.slices.player.usecase.model;

import java.util.List;

/**
 * Character as read from a source (PDF or D&D Beyond), before it is mapped to the database.
 * Names are the texts of the source (mostly English); numbers are already computed. null = not in the source.
 */
public record ImportedCharacter(
        String characterName,
        String playerName,
        String raceName,
        String className,
        String subclassName,
        int level,
        String genderName,
        String backgroundName,
        Integer age,
        AbilityScores abilities,
        Integer maxHitPoints,
        Integer currentHitPoints,
        Integer temporaryHitPoints,
        Integer armorClass,
        Integer speedFeet,
        Integer initiativeBonus,
        Integer proficiencyBonus,
        Integer passivePerception,
        List<ImportedAction> actions,
        String avatarUrl) {

    public ImportedCharacter {
        if (characterName == null || characterName.isBlank()) {
            throw new IllegalArgumentException("Der Charakterbogen enthaelt keinen Charakternamen.");
        }
        actions = actions == null ? List.of() : List.copyOf(actions);
    }
}
