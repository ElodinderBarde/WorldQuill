package ch.Elodin.RealmQuill.slices.rules.usecase;

import ch.Elodin.RealmQuill.slices.rules.entity.OfficialRuleEntry;
import ch.Elodin.RealmQuill.slices.rules.entity.SrdClassFeature;
import ch.Elodin.RealmQuill.slices.rules.entity.SrdFeat;
import ch.Elodin.RealmQuill.slices.rules.entity.SrdSpell;
import ch.Elodin.RealmQuill.slices.rules.usecase.model.RuleAbility;

import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Stream;

/**
 * Finds spells, class features and feats by their German or English name: the ability names of an import
 * (mostly English from D&D Beyond) get their German rule text, and the game master can add abilities to a character.
 */
public class RuleAbilitySearch {

    public static final int MAX_RESULTS = 30;
    private static final int MIN_QUERY_LENGTH = 2;
    private static final String SPELL = "SPELL";
    private static final String FEATURE = "FEATURE";
    private static final Map<String, String> CLASS_NAMES = Map.ofEntries(
            Map.entry("BARBARIAN", "Barbar"), Map.entry("BARD", "Barde"), Map.entry("CLERIC", "Kleriker"),
            Map.entry("DRUID", "Druide"), Map.entry("FIGHTER", "Kämpfer"), Map.entry("MONK", "Mönch"),
            Map.entry("PALADIN", "Paladin"), Map.entry("RANGER", "Waldläufer"), Map.entry("ROGUE", "Schurke"),
            Map.entry("SORCERER", "Zauberer"), Map.entry("WARLOCK", "Hexenmeister"), Map.entry("WIZARD", "Magier"));

    private final OfficialRulesInteractor rules;

    public RuleAbilitySearch(OfficialRulesInteractor rules) {
        this.rules = rules;
    }

    /**
     * exact: entries whose German or English name equals the query (case ignored), for the lookup of a name.
     * Otherwise entries whose name contains the query; names that start with it come first. At most MAX_RESULTS.
     */
    public List<RuleAbility> search(String query, boolean exact) {
        final String needle = query == null ? "" : query.trim().toLowerCase(Locale.ROOT);
        if (needle.length() < (exact ? 1 : MIN_QUERY_LENGTH)) {
            return List.of();
        }
        return all()
                .filter(ability -> exact ? equalsName(ability, needle) : containsName(ability, needle))
                .sorted(Comparator.comparing((RuleAbility ability) -> !startsWithName(ability, needle))
                        .thenComparing(RuleAbility::nameDe))
                .limit(MAX_RESULTS)
                .toList();
    }

    /** Every spell, class feature and feat, for a translation of many names in one pass. */
    public List<RuleAbility> allAbilities() {
        return all().toList();
    }

    private Stream<RuleAbility> all() {
        return Stream.of(
                rules.spells().stream().map(this::ofSpell),
                rules.classFeatures().stream().map(this::ofFeature),
                rules.feats().stream().map(this::ofFeat)).flatMap(stream -> stream);
    }

    private RuleAbility ofSpell(SrdSpell spell) {
        final String grade = spell.getLevel() == 0 ? "Zaubertrick" : "Zauber Grad " + spell.getLevel();
        return ability("spell", SPELL, spell, grade + (spell.getSchool() == null ? "" : " · " + spell.getSchool()));
    }

    private RuleAbility ofFeature(SrdClassFeature feature) {
        final String className = CLASS_NAMES.getOrDefault(feature.getClassName(), feature.getClassName());
        final String subclass = feature.getSubclassDe() == null ? "" : " (" + feature.getSubclassDe() + ")";
        return ability("feature", FEATURE, feature,
                "Klassenmerkmal · " + className + subclass + " Stufe " + feature.getLevel());
    }

    private RuleAbility ofFeat(SrdFeat feat) {
        return ability("feat", FEATURE, feat, "Talent" + (feat.getHeader() == null ? "" : " · " + feat.getHeader()));
    }

    private static RuleAbility ability(String refPrefix, String kind, OfficialRuleEntry entry, String subtitle) {
        return new RuleAbility(refPrefix + ":" + entry.getId(), kind, entry.getNameDe(), entry.getNameEn(), subtitle,
                entry.getDescription(), entry.getPage());
    }

    private static boolean equalsName(RuleAbility ability, String needle) {
        return needle.equals(lower(ability.nameDe())) || needle.equals(lower(ability.nameEn()));
    }

    private static boolean containsName(RuleAbility ability, String needle) {
        return lower(ability.nameDe()).contains(needle) || lower(ability.nameEn()).contains(needle);
    }

    private static boolean startsWithName(RuleAbility ability, String needle) {
        return lower(ability.nameDe()).startsWith(needle) || lower(ability.nameEn()).startsWith(needle);
    }

    private static String lower(String name) {
        return name == null ? "" : name.toLowerCase(Locale.ROOT);
    }
}
