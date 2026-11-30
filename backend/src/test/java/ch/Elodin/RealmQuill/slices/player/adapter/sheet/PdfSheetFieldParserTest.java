package ch.Elodin.RealmQuill.slices.player.adapter.sheet;

import ch.Elodin.RealmQuill.slices.player.entity.ActionKind;
import ch.Elodin.RealmQuill.slices.player.entity.DamageType;
import ch.Elodin.RealmQuill.slices.player.usecase.model.AbilityScores;
import ch.Elodin.RealmQuill.slices.player.usecase.model.ImportedAction;
import ch.Elodin.RealmQuill.slices.player.usecase.model.ImportedCharacter;
import org.junit.jupiter.api.Test;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

/** Field names and formats as in the PDF export of D&D Beyond (values synthetic). */
class PdfSheetFieldParserTest {

    private final PdfSheetFieldParser parser = new PdfSheetFieldParser();

    @Test
    void sheetFields_becomeCharacter() {
        final ImportedCharacter character = parser.parse(sheet());

        assertEquals("Testheld", character.characterName());
        assertEquals("Variant Human", character.raceName());
        assertEquals("Wizard", character.className());
        assertEquals(5, character.level());
        assertEquals("Male", character.genderName());
        assertEquals(31, character.age());
        assertEquals(new AbilityScores(10, 13, 8, 16, 14, 12), character.abilities());
        assertEquals(23, character.maxHitPoints());
        assertNull(character.currentHitPoints());
        assertNull(character.temporaryHitPoints());
        assertEquals(12, character.armorClass());
        assertEquals(30, character.speedFeet());
        assertEquals(2, character.initiativeBonus());
        assertEquals(3, character.proficiencyBonus());
        assertEquals(13, character.passivePerception());
    }

    @Test
    void weaponsAndActionSections_becomeActions() {
        final List<ImportedAction> actions = parser.parse(sheet()).actions();

        assertEquals(List.of(
                new ImportedAction(ActionKind.ATTACK, "Dagger", 4, "1d4+1", DamageType.PIERCING),
                new ImportedAction(ActionKind.ATTACK, "Unarmed Strike", 3, "1", DamageType.BLUDGEONING),
                ImportedAction.of(ActionKind.BONUS_ACTION, "Bardic Inspiration"),
                ImportedAction.of(ActionKind.REACTION, "Cutting Words")), actions);
    }

    /** Regression: a description that runs on into the next field was taken as an action name (too long, 500). */
    @Test
    void descriptionContinuedInNextField_isNoAction() {
        final Map<String, String> fields = sheet();
        fields.put("Actions1", "=== ACTIONS === \nWild Shape • 2 / Short Rest \n     As an action, you can assume"
                + " the shape of a beast. [2nd] Max CR 1/4");
        fields.put("Actions2", "[4th] Max CR 1/2 (no flying speed) \n\nYou can stay in beast shape for 2 hours before"
                + " reverting back to your normal form (or as a bonus action earlier or if you fall unconscious). \n\n"
                + "=== BONUS ACTIONS === \nCombat Wild Shape \n     You can use Wild Shape as a bonus action.");
        fields.remove("Actions3");

        final List<ImportedAction> actions = parser.parse(fields).actions().stream()
                .filter(action -> action.kind() != ActionKind.ATTACK).toList();

        assertEquals(List.of(ImportedAction.of(ActionKind.ACTION, "Wild Shape"),
                ImportedAction.of(ActionKind.BONUS_ACTION, "Combat Wild Shape")), actions);
    }

    @Test
    void tooLongName_isCut() {
        assertEquals(ImportedAction.MAX_NAME_LENGTH, ImportedAction.of(ActionKind.OTHER, "x".repeat(300)).name().length());
    }

    @Test
    void sheetWithoutName_isRejected() {
        final Map<String, String> fields = sheet();
        fields.remove("CharacterName");

        assertThrows(IllegalArgumentException.class, () -> parser.parse(fields));
    }

    private static Map<String, String> sheet() {
        final Map<String, String> fields = new HashMap<>();
        fields.put("CharacterName", "Testheld");
        fields.put("CLASS  LEVEL", "Fighter 1 / Wizard 4");
        fields.put("RACE", "Variant Human");
        fields.put("GENDER", "Male");
        fields.put("AGE", "31");
        fields.put("STR", "10");
        fields.put("DEXmod ", "+1");
        fields.put("DEX", "13");
        fields.put("CON", "8");
        fields.put("INT", "16");
        fields.put("WIS", "14");
        fields.put("CHA", "12");
        fields.put("MaxHP", "23");
        fields.put("CurrentHP", "");
        fields.put("TempHP", "--");
        fields.put("AC", "12");
        fields.put("Speed", "30 ft. (Walking)");
        fields.put("Init", "+2");
        fields.put("ProfBonus", "+3");
        fields.put("Passive1", "13");
        fields.put("Wpn Name", "Dagger");
        fields.put("Wpn1 AtkBonus", "+4");
        fields.put("Wpn1 Damage", "1d4+1 Piercing");
        fields.put("Wpn Name 2", "Unarmed Strike");
        fields.put("Wpn2 AtkBonus ", "+3");
        fields.put("Wpn2 Damage ", "1 Bludgeoning");
        fields.put("Actions1", "=== ACTIONS === \nStandard Actions \n     Attack, Dash\n\n=== BONUS ACTIONS === \n"
                + "Bardic Inspiration • 3 / Short Rest \n     As a bonus action ...");
        fields.put("Actions2", "=== REACTIONS === \nCutting Words \n     As a reaction ...");
        return fields;
    }
}
