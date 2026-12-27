package ch.Elodin.RealmQuill.slices.rules.usecase;

import ch.Elodin.RealmQuill.slices.rules.entity.SrdClassFeature;
import ch.Elodin.RealmQuill.slices.rules.entity.SrdSpell;
import ch.Elodin.RealmQuill.slices.rules.usecase.model.RuleAbility;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class RuleAbilitySearchTest {

    private final OfficialRulesInteractor rules = mock(OfficialRulesInteractor.class);
    private final RuleAbilitySearch search = new RuleAbilitySearch(rules);

    RuleAbilitySearchTest() {
        final SrdSpell fireBolt = new SrdSpell();
        fireBolt.setId(1);
        fireBolt.setNameDe("Feuerpfeil");
        fireBolt.setNameEn("Fire Bolt");
        fireBolt.setLevel(0);
        fireBolt.setDescription("Ein Feuerstrahl.");
        final SrdSpell fireball = new SrdSpell();
        fireball.setId(2);
        fireball.setNameDe("Feuerball");
        fireball.setNameEn("Fireball");
        fireball.setLevel(3);
        final SrdClassFeature rage = new SrdClassFeature();
        rage.setId(5);
        rage.setNameDe("Kampfrausch");
        rage.setNameEn("Rage");
        rage.setClassName("BARBARIAN");
        rage.setLevel(1);
        when(rules.spells()).thenReturn(List.of(fireball, fireBolt));
        when(rules.classFeatures()).thenReturn(List.of(rage));
        when(rules.feats()).thenReturn(List.of());
    }

    @Test
    void exact_findsTheGermanTextOfAnEnglishName() {
        final List<RuleAbility> found = search.search("rage", true);

        assertEquals(1, found.size());
        assertEquals("feature:5", found.get(0).ref());
        assertEquals("FEATURE", found.get(0).kind());
        assertEquals("Klassenmerkmal · Barbar Stufe 1", found.get(0).subtitle());
    }

    @Test
    void contains_findsGermanAndEnglishNames() {
        assertEquals(List.of("Feuerball", "Feuerpfeil"),
                search.search("feuer", false).stream().map(RuleAbility::nameDe).toList());
        assertEquals("Zaubertrick", search.search("Fire Bolt", false).get(0).subtitle());
    }

    @Test
    void tooShortQuery_findsNothing() {
        assertTrue(search.search("f", false).isEmpty());
        assertTrue(search.search(null, true).isEmpty());
    }
}
