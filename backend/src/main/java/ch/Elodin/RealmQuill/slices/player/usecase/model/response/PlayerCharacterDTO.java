package ch.Elodin.RealmQuill.slices.player.usecase.model.response;

import ch.Elodin.RealmQuill.slices.player.entity.SheetField;
import ch.Elodin.RealmQuill.slices.player.usecase.model.PurseDTO;

import java.time.Instant;
import java.util.List;

/** Player character for overview and detail page. Names of the lookup tables as text. */
public record PlayerCharacterDTO(
        long id,
        String characterName,
        String playerName,
        Long partyId,
        String partyName,
        PurseDTO purse,
        String race,
        String npcClass,
        String subclass,
        String gender,
        String background,
        int level,
        Integer age,
        AbilitiesDTO abilities,
        Integer maxHitPoints,
        Integer currentHitPoints,
        int temporaryHitPoints,
        Integer armorClass,
        Integer speedFeet,
        Integer initiativeBonus,
        Integer proficiencyBonus,
        Integer passivePerception,
        String importSource,
        String sourceUrl,
        boolean refreshable,
        String avatarUrl,
        Instant importedAt,
        String ruleSystem,
        List<SheetField> sheetFields,
        String notes,
        List<ActionDTO> actions) {

    public record AbilitiesDTO(int strength, int dexterity, int constitution, int intelligence, int wisdom, int charisma) {
    }

    /**
     * kind: ActionKind; damageType: DamageType code, the frontend shows the German name.
     * custom: added on the page; ruleRef: entry of the official rules ("spell:12").
     */
    public record ActionDTO(Long id, String kind, String name, Integer attackBonus, String damageDice, String damageType,
                            String description, boolean custom, String ruleRef) {
    }
}
