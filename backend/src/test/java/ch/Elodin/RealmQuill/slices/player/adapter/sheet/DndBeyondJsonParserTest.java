package ch.Elodin.RealmQuill.slices.player.adapter.sheet;

import ch.Elodin.RealmQuill.slices.player.entity.ActionKind;
import ch.Elodin.RealmQuill.slices.player.entity.DamageType;
import ch.Elodin.RealmQuill.slices.player.usecase.model.AbilityScores;
import ch.Elodin.RealmQuill.slices.player.usecase.model.ImportedAction;
import ch.Elodin.RealmQuill.slices.player.usecase.model.ImportedCharacter;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;

/** Structure as in character-service v5 of D&D Beyond; values synthetic. */
class DndBeyondJsonParserTest {

    private static final String CHARACTER = """
            {
              "name": "Testheld", "username": "spieler1", "gender": "Female", "age": 25,
              "baseHitPoints": 28, "bonusHitPoints": null, "overrideHitPoints": null,
              "removedHitPoints": 5, "temporaryHitPoints": 2,
              "stats": [{"id":1,"value":10},{"id":2,"value":13},{"id":3,"value":8},
                        {"id":4,"value":12},{"id":5,"value":14},{"id":6,"value":15}],
              "bonusStats": [{"id":1,"value":null},{"id":2,"value":null},{"id":3,"value":null},
                             {"id":4,"value":null},{"id":5,"value":null},{"id":6,"value":null}],
              "overrideStats": [{"id":1,"value":null},{"id":2,"value":null},{"id":3,"value":null},
                                {"id":4,"value":null},{"id":5,"value":null},{"id":6,"value":null}],
              "race": {"fullName": "Variant Human", "baseName": "Human", "weightSpeeds": {"normal": {"walk": 30}},
                       "racialTraits": [{"definition": {"name": "Languages"}}, {"definition": {"name": "Darkvision"}}]},
              "background": {"definition": {"name": "Entertainer"}},
              "classes": [{"level": 5, "isStartingClass": true, "definition": {"name": "Bard"},
                           "classFeatures": [
                             {"definition": {"name": "Bardic Inspiration", "requiredLevel": 1}},
                             {"definition": {"name": "Hit Points", "requiredLevel": 1}},
                             {"definition": {"name": "Font of Inspiration", "requiredLevel": 5}},
                             {"definition": {"name": "Countercharm", "requiredLevel": 6}},
                             {"definition": {"name": "Equipment", "requiredLevel": 1, "hideInSheet": true}}],
                           "subclassDefinition": {"name": "College of Lore",
                             "classFeatures": [{"name": "Cutting Words", "requiredLevel": 3},
                                               {"name": "Peerless Skill", "requiredLevel": 14}]}}],
              "feats": [{"definition": {"name": "Grappler"}}],
              "decorations": {"avatarUrl": "https://example.invalid/avatar.png"},
              "modifiers": {
                "race": [{"type":"bonus","subType":"charisma-score","value":1},
                         {"type":"bonus","subType":"intelligence-score","value":1}],
                "class": [{"type":"bonus","subType":"choose-an-ability-score","value":1},
                          {"type":"half-proficiency","subType":"ability-checks","value":null},
                          {"type":"proficiency","subType":"perception","value":null}],
                "background": [], "feat": [],
                "item": [{"type":"bonus","subType":"strength-score","value":4}]
              },
              "inventory": [
                {"equipped": true, "definition": {"name": "Leather", "filterType": "Armor", "armorTypeId": 1, "armorClass": 11}},
                {"equipped": true, "definition": {"name": "Rapier", "filterType": "Weapon", "attackType": 1,
                  "damage": {"diceString": "1d8"}, "damageType": "Piercing", "properties": [{"name": "Finesse"}]}},
                {"equipped": false, "definition": {"name": "Greataxe", "filterType": "Weapon", "attackType": 1,
                  "damage": {"diceString": "1d12"}, "damageType": "Slashing", "properties": []}}
              ],
              "actions": {
                "class": [{"name": "Bardic Inspiration", "activation": {"activationType": 3}},
                          {"name": "Cutting Words", "activation": {"activationType": 4}}],
                "feat": [{"name": "Grappling Pin", "activation": {"activationType": 1}}]
              },
              "classSpells": [{"spells": [{"definition": {"name": "Healing Word", "level": 1}},
                                          {"definition": {"name": "Vicious Mockery", "level": 0}}]}],
              "spells": {"race": [], "feat": [{"definition": {"name": "Charm Person", "level": 1}}], "item": null}
            }
            """;

    private final DndBeyondJsonParser parser = new DndBeyondJsonParser();

    @Test
    void valuesAreComputedLikeTheSheet() throws Exception {
        final ImportedCharacter character = parser.parse(new ObjectMapper().readTree(CHARACTER));

        assertEquals("Testheld", character.characterName());
        assertEquals("spieler1", character.playerName());
        assertEquals("Variant Human", character.raceName());
        assertEquals("Bard", character.className());
        assertEquals("College of Lore", character.subclassName());
        assertEquals(5, character.level());
        assertEquals("Entertainer", character.backgroundName());
        assertEquals(25, character.age());
        // Race bonuses count, item bonuses and open choices do not.
        assertEquals(new AbilityScores(10, 13, 8, 13, 14, 16), character.abilities());
        // 28 + CON modifier (-1) * level 5
        assertEquals(23, character.maxHitPoints());
        assertEquals(18, character.currentHitPoints());
        assertEquals(2, character.temporaryHitPoints());
        // Leather 11 + DEX modifier 1
        assertEquals(12, character.armorClass());
        assertEquals(30, character.speedFeet());
        assertEquals(3, character.proficiencyBonus());
        // DEX modifier 1 + half proficiency (Jack of All Trades) 1
        assertEquals(2, character.initiativeBonus());
        // 10 + WIS modifier 2 + proficiency 3
        assertEquals(15, character.passivePerception());
    }

    @Test
    void equippedWeaponsUnarmedStrikeActionsSpellsAndFeatures() throws Exception {
        final List<ImportedAction> actions = parser.parse(new ObjectMapper().readTree(CHARACTER)).actions();

        assertEquals(List.of(
                new ImportedAction(ActionKind.ATTACK, "Rapier", 4, "1d8+1", DamageType.PIERCING),
                new ImportedAction(ActionKind.ATTACK, "Unarmed Strike", 3, "1", DamageType.BLUDGEONING),
                ImportedAction.of(ActionKind.BONUS_ACTION, "Bardic Inspiration"),
                ImportedAction.of(ActionKind.REACTION, "Cutting Words"),
                ImportedAction.of(ActionKind.ACTION, "Grappling Pin"),
                ImportedAction.of(ActionKind.SPELL, "Vicious Mockery"),
                ImportedAction.of(ActionKind.SPELL, "Charm Person"),
                ImportedAction.of(ActionKind.SPELL, "Healing Word"),
                // Bardic Inspiration and Cutting Words stay actions; Hit Points, hidden and higher-level entries are left out.
                ImportedAction.of(ActionKind.FEATURE, "Font of Inspiration"),
                ImportedAction.of(ActionKind.FEATURE, "Darkvision"),
                ImportedAction.of(ActionKind.FEATURE, "Grappler")), actions);
    }
}
