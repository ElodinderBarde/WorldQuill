package ch.Elodin.RealmQuill.core.framework.official;

import ch.Elodin.RealmQuill.core.usecase.official.OfficialEntry;
import ch.Elodin.RealmQuill.slices.item.entity.EnumRarity;
import ch.Elodin.RealmQuill.slices.item.usecase.official.ItemDefinition;
import ch.Elodin.RealmQuill.slices.monster.entity.ActionSection;
import ch.Elodin.RealmQuill.slices.monster.usecase.official.MonsterDefinition;
import ch.Elodin.RealmQuill.slices.rules.usecase.model.ClassFeatureDefinition;
import ch.Elodin.RealmQuill.slices.rules.usecase.model.FeatDefinition;
import ch.Elodin.RealmQuill.slices.rules.usecase.model.OriginDefinition;
import ch.Elodin.RealmQuill.slices.rules.usecase.model.SpellDefinition;
import org.junit.jupiter.api.Test;

import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

/** Checks the generated files of resources/srd against the records: a new build of tools/srd must still fit. */
class ClasspathOfficialRulesSourceTest {

    private static final int SPELLS = 339;
    private static final int MONSTERS = 336;
    private static final int FEATS = 17;
    private static final int ORIGINS = 13;
    private static final int CLASS_FEATURES = 232;
    private static final int ITEMS = 473;
    // items.details is VARCHAR(300): header and table values together.
    private static final int DETAILS_LENGTH = 300;
    private static final Set<String> SECTIONS = Set.of("traits", "actions", "bonusActions", "reactions", "legendaryActions");

    private final ClasspathOfficialRulesSource source = new ClasspathOfficialRulesSource();

    @Test
    void spells() {
        final List<OfficialEntry<SpellDefinition>> spells = loadUnique("spells.json", SpellDefinition.class, SPELLS);
        assertTrue(spells.stream().allMatch(spell -> !spell.content().nameDe().isBlank() && !spell.content().classes().isEmpty()));
    }

    @Test
    void monsters_sectionsAreKnown() {
        final List<OfficialEntry<MonsterDefinition>> monsters = loadUnique("monsters.json", MonsterDefinition.class, MONSTERS);
        final Set<String> sections = monsters.stream().flatMap(monster -> monster.content().actions().stream())
                .map(action -> action.section()).collect(Collectors.toSet());
        assertEquals(SECTIONS, sections);
        assertEquals(SECTIONS.size(), ActionSection.values().length);
        assertTrue(monsters.stream().allMatch(monster -> monster.content().abilities().size() == 6));
    }

    @Test
    void items_fitTheCatalog() {
        final List<OfficialEntry<ItemDefinition>> items = loadUnique("items.json", ItemDefinition.class, ITEMS);
        final Set<String> rarityKeys = Arrays.stream(EnumRarity.values()).map(EnumRarity::getKey).collect(Collectors.toSet());
        assertTrue(items.stream().map(item -> item.content().rarity()).filter(Objects::nonNull).allMatch(rarityKeys::contains),
                "every rarity has a German label");
        assertTrue(items.stream().allMatch(item -> item.content().priceCopper() == null || item.content().priceCopper() >= 0));
        assertTrue(items.stream().allMatch(item ->
                item.content().header().length() + item.content().details().length() + 2 <= DETAILS_LENGTH));
    }

    @Test
    void featsClassFeaturesAndOrigins() {
        loadUnique("feats.json", FeatDefinition.class, FEATS);
        loadUnique("class-features.json", ClassFeatureDefinition.class, CLASS_FEATURES);
        loadUnique("origins.json", OriginDefinition.class, ORIGINS);
    }

    @Test
    void hashChangesWithTheContent() {
        final List<OfficialEntry<FeatDefinition>> feats = source.load("feats.json", FeatDefinition.class);
        assertNotEquals(feats.get(0).contentHash(), feats.get(1).contentHash());
        assertEquals(feats.get(0).contentHash(), source.load("feats.json", FeatDefinition.class).get(0).contentHash());
    }

    @Test
    void missingFile_isABrokenBuild() {
        assertThrows(IllegalStateException.class, () -> source.load("fehlt.json", FeatDefinition.class));
    }

    private <T> List<OfficialEntry<T>> loadUnique(String file, Class<T> type, int expected) {
        final List<OfficialEntry<T>> entries = source.load(file, type);
        assertEquals(expected, entries.size(), file);
        final Set<String> keys = entries.stream().map(OfficialEntry::key).collect(Collectors.toSet());
        assertEquals(expected, keys.size(), file + ": keys unique");
        assertFalse(keys.stream().anyMatch(key -> key.isBlank() || !key.equals(key.toLowerCase(Locale.ROOT))), file);
        return entries;
    }
}
