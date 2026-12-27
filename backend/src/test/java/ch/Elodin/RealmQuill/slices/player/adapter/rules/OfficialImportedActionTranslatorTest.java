package ch.Elodin.RealmQuill.slices.player.adapter.rules;

import ch.Elodin.RealmQuill.slices.item.entity.Item;
import ch.Elodin.RealmQuill.slices.item.usecase.ItemGateway;
import ch.Elodin.RealmQuill.slices.player.entity.ActionKind;
import ch.Elodin.RealmQuill.slices.player.entity.DamageType;
import ch.Elodin.RealmQuill.slices.player.usecase.model.ImportedAction;
import ch.Elodin.RealmQuill.slices.rules.usecase.RuleAbilitySearch;
import ch.Elodin.RealmQuill.slices.rules.usecase.model.RuleAbility;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class OfficialImportedActionTranslatorTest {

    private static RuleAbility rule(String ref, String kind, String nameDe, String nameEn) {
        return new RuleAbility(ref, kind, nameDe, nameEn, null, null, 0);
    }

    private static Item item(String nameDe, String nameEn) {
        final Item item = new Item();
        item.setItemName(nameDe);
        item.setNameEn(nameEn);
        return item;
    }

    private final RuleAbilitySearch rules = mock(RuleAbilitySearch.class);
    private final ItemGateway items = mock(ItemGateway.class);
    private final OfficialImportedActionTranslator translator = new OfficialImportedActionTranslator(rules, items);

    @Test
    void englishNamesGetTheGermanNameAndTheRuleReference() {
        when(rules.allAbilities()).thenReturn(List.of(
                rule("feature:4", "FEATURE", "Bardische Inspiration", "Bardic Inspiration"),
                rule("spell:9", "SPELL", "Heilendes Wort", "Healing Word"),
                rule("feature:20", "FEATURE", "Zauberwirken", "Spellcasting"),
                rule("feature:21", "FEATURE", "Zauberwirken", "Spellcasting")));
        when(items.findOfficial()).thenReturn(List.of(item("Dolch", "Dagger")));

        final List<ImportedAction> translated = translator.translate(List.of(
                ImportedAction.of(ActionKind.BONUS_ACTION, "bardic inspiration"),
                ImportedAction.of(ActionKind.SPELL, "Healing Word"),
                ImportedAction.of(ActionKind.FEATURE, "Spellcasting"),
                new ImportedAction(ActionKind.ATTACK, "Dagger", 4, "1d4+2", DamageType.PIERCING),
                new ImportedAction(ActionKind.ATTACK, "Unarmed Strike", 3, "1", DamageType.BLUDGEONING),
                ImportedAction.of(ActionKind.ACTION, "Grappling Pin")));

        assertEquals(List.of(
                new ImportedAction(ActionKind.BONUS_ACTION, "Bardische Inspiration", null, null, null, "feature:4"),
                new ImportedAction(ActionKind.SPELL, "Heilendes Wort", null, null, null, "spell:9"),
                // Same German name in every class: translated, but no single rule text to point at.
                new ImportedAction(ActionKind.FEATURE, "Zauberwirken", null, null, null, null),
                new ImportedAction(ActionKind.ATTACK, "Dolch", 4, "1d4+2", DamageType.PIERCING, null),
                new ImportedAction(ActionKind.ATTACK, "Waffenloser Schlag", 3, "1", DamageType.BLUDGEONING, null),
                ImportedAction.of(ActionKind.ACTION, "Grappling Pin")), translated);
    }

    @Test
    void aSpellIsNotTranslatedWithAFeatureOfTheSameName() {
        when(rules.allAbilities()).thenReturn(List.of(rule("feature:7", "FEATURE", "Göttlicher Schlag", "Divine Smite")));
        when(items.findOfficial()).thenReturn(List.of());

        assertEquals(List.of(ImportedAction.of(ActionKind.SPELL, "Divine Smite")),
                translator.translate(List.of(ImportedAction.of(ActionKind.SPELL, "Divine Smite"))));
    }
}
