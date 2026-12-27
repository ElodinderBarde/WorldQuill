package ch.Elodin.RealmQuill.slices.player.adapter.sheet;

import ch.Elodin.RealmQuill.slices.player.entity.ActionKind;
import ch.Elodin.RealmQuill.slices.player.entity.DamageType;
import ch.Elodin.RealmQuill.slices.player.usecase.model.AbilityScores;
import ch.Elodin.RealmQuill.slices.player.usecase.model.ImportedAction;
import ch.Elodin.RealmQuill.slices.player.usecase.model.ImportedCharacter;
import com.fasterxml.jackson.databind.JsonNode;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Stream;
import java.util.stream.StreamSupport;

/**
 * Computes the sheet values from the character JSON of D&D Beyond ("data" of character-service v5).
 * The site sends base values and modifiers, not the results; this class applies the common rules.
 * Simplified: magic items, "set" modifiers and special armor class rules (unarmored defense) are not applied.
 * Abilities: attacks, actions, spells (cantrips first), class and subclass features up to the class level,
 * racial traits and feats; every name once, the first entry wins (an action before the same feature).
 */
public class DndBeyondJsonParser {

    private static final String[] ABILITY_KEYS = {"strength", "dexterity", "constitution", "intelligence", "wisdom", "charisma"};
    private static final int STRENGTH = 0;
    private static final int DEXTERITY = 1;
    private static final int CONSTITUTION = 2;
    private static final int INTELLIGENCE = 3;
    private static final int WISDOM = 4;
    private static final int CHARISMA = 5;
    private static final int PASSIVE_BASE = 10;
    private static final int UNARMORED_AC = 10;
    private static final int BASE_PROFICIENCY = 2;
    private static final int LEVELS_PER_PROFICIENCY_STEP = 4;
    private static final int MEDIUM_ARMOR_MAX_DEX = 2;
    private static final int LIGHT_ARMOR = 1;
    private static final int MEDIUM_ARMOR = 2;
    private static final int HEAVY_ARMOR = 3;
    private static final int SHIELD = 4;
    private static final int RANGED_ATTACK = 2;
    private static final String UNARMED_STRIKE = "Unarmed Strike";
    private static final Map<Integer, ActionKind> ACTIVATION_KIND = Map.of(
            1, ActionKind.ACTION, 3, ActionKind.BONUS_ACTION, 4, ActionKind.REACTION);
    // Modifiers of items are left out: they apply only to equipped or attuned items.
    private static final List<String> CHARACTER_MODIFIER_SOURCES = List.of("race", "class", "background", "feat");
    // Entries of the sheet that describe the build (hit points, proficiencies, choices), not an ability of the character.
    private static final Set<String> BUILD_ENTRIES = Set.of("hit points", "proficiencies", "equipment",
            "ability score improvement", "ability score increase", "ability score increases", "languages", "skills",
            "feat", "age", "size", "speed", "alignment", "creature type", "subclass feature");

    public ImportedCharacter parse(JsonNode character) {
        final List<JsonNode> modifiers = characterModifiers(character);
        final AbilityScores abilities = abilities(character, modifiers);
        final JsonNode primaryClass = primaryClass(character);
        final int level = stream(character.path("classes")).mapToInt(node -> node.path("level").asInt()).sum();
        final int proficiency = BASE_PROFICIENCY + (Math.max(1, level) - 1) / LEVELS_PER_PROFICIENCY_STEP;
        final Integer maxHitPoints = maxHitPoints(character, modifiers, abilities, level);
        return new ImportedCharacter(
                text(character.path("name")),
                text(character.path("username")),
                Optional.ofNullable(text(character.path("race").path("fullName"))).orElse(text(character.path("race").path("baseName"))),
                primaryClass == null ? null : text(primaryClass.path("definition").path("name")),
                primaryClass == null ? null : text(primaryClass.path("subclassDefinition").path("name")),
                level,
                text(character.path("gender")),
                backgroundName(character),
                SheetText.firstNumber(text(character.path("age"))),
                abilities,
                maxHitPoints,
                maxHitPoints == null ? null : maxHitPoints - character.path("removedHitPoints").asInt(0),
                character.path("temporaryHitPoints").asInt(0),
                armorClass(character, AbilityScores.modifierOf(abilities.dexterity())),
                intOrNull(character.path("race").path("weightSpeeds").path("normal").path("walk")),
                AbilityScores.modifierOf(abilities.dexterity()) + checkBonus(modifiers, "initiative", proficiency),
                proficiency,
                PASSIVE_BASE + AbilityScores.modifierOf(abilities.wisdom()) + checkBonus(modifiers, "perception", proficiency),
                abilities(character, abilities, proficiency),
                text(character.path("decorations").path("avatarUrl")));
    }

    private List<JsonNode> characterModifiers(JsonNode character) {
        return CHARACTER_MODIFIER_SOURCES.stream()
                .flatMap(source -> stream(character.path("modifiers").path(source)))
                .toList();
    }

    private AbilityScores abilities(JsonNode character, List<JsonNode> modifiers) {
        final int[] scores = new int[ABILITY_KEYS.length];
        for (int index = 0; index < ABILITY_KEYS.length; ++index) {
            scores[index] = abilityScore(character, modifiers, index);
        }
        return new AbilityScores(scores[STRENGTH], scores[DEXTERITY], scores[CONSTITUTION], scores[INTELLIGENCE],
                scores[WISDOM], scores[CHARISMA]);
    }

    // stats, bonusStats and overrideStats are lists with ids 1..6 in the order of ABILITY_KEYS.
    private int abilityScore(JsonNode character, List<JsonNode> modifiers, int index) {
        final Integer override = statValue(character.path("overrideStats"), index);
        if (override != null) {
            return override;
        }
        final int base = Optional.ofNullable(statValue(character.path("stats"), index)).orElse(PASSIVE_BASE);
        final int bonus = Optional.ofNullable(statValue(character.path("bonusStats"), index)).orElse(0);
        return base + bonus + sumOf(modifiers, "bonus", ABILITY_KEYS[index] + "-score");
    }

    private Integer statValue(JsonNode stats, int index) {
        return stream(stats)
                .filter(stat -> stat.path("id").asInt() == index + 1)
                .findFirst()
                .map(stat -> intOrNull(stat.path("value")))
                .orElse(null);
    }

    private JsonNode primaryClass(JsonNode character) {
        return stream(character.path("classes"))
                .max(Comparator.comparing((JsonNode node) -> node.path("isStartingClass").asBoolean())
                        .thenComparingInt(node -> node.path("level").asInt()))
                .orElse(null);
    }

    private String backgroundName(JsonNode character) {
        final JsonNode background = character.path("background");
        return Optional.ofNullable(text(background.path("definition").path("name")))
                .orElse(text(background.path("customBackground").path("name")));
    }

    private Integer maxHitPoints(JsonNode character, List<JsonNode> modifiers, AbilityScores abilities, int level) {
        final Integer override = intOrNull(character.path("overrideHitPoints"));
        if (override != null) {
            return override;
        }
        final Integer base = intOrNull(character.path("baseHitPoints"));
        if (base == null) {
            return null;
        }
        final int perLevel = AbilityScores.modifierOf(abilities.constitution()) + sumOf(modifiers, "bonus", "hit-points-per-level");
        return base + character.path("bonusHitPoints").asInt(0) + perLevel * level;
    }

    private int armorClass(JsonNode character, int dexterityModifier) {
        final List<JsonNode> equipped = equippedItems(character).toList();
        final int shield = equipped.stream()
                .filter(item -> item.path("definition").path("armorTypeId").asInt() == SHIELD)
                .mapToInt(item -> item.path("definition").path("armorClass").asInt())
                .sum();
        final int body = equipped.stream()
                .map(item -> item.path("definition"))
                .filter(definition -> definition.path("armorTypeId").asInt() >= LIGHT_ARMOR
                        && definition.path("armorTypeId").asInt() <= HEAVY_ARMOR)
                .findFirst()
                .map(definition -> switch (definition.path("armorTypeId").asInt()) {
                    case LIGHT_ARMOR -> definition.path("armorClass").asInt() + dexterityModifier;
                    case MEDIUM_ARMOR -> definition.path("armorClass").asInt() + Math.min(dexterityModifier, MEDIUM_ARMOR_MAX_DEX);
                    default -> definition.path("armorClass").asInt();
                })
                .orElse(UNARMORED_AC + dexterityModifier);
        return body + shield;
    }

    /** Proficiency on a check: expertise doubles it, "half-proficiency" (for example Jack of All Trades) halves it. */
    private int checkBonus(List<JsonNode> modifiers, String check, int proficiency) {
        final int flatBonus = sumOf(modifiers, "bonus", check);
        if (has(modifiers, "expertise", check)) {
            return flatBonus + 2 * proficiency;
        }
        if (has(modifiers, "proficiency", check)) {
            return flatBonus + proficiency;
        }
        if (has(modifiers, "half-proficiency", check) || has(modifiers, "half-proficiency", "ability-checks")) {
            return flatBonus + proficiency / 2;
        }
        return flatBonus;
    }

    private List<ImportedAction> abilities(JsonNode character, AbilityScores abilities, int proficiency) {
        final Map<String, ImportedAction> byName = new LinkedHashMap<>();
        Stream.of(attacks(character, abilities, proficiency), actions(character), spells(character), features(character))
                .flatMap(List::stream)
                .forEach(ability -> byName.putIfAbsent(ability.name().toLowerCase(Locale.ROOT), ability));
        return List.copyOf(byName.values());
    }

    private List<ImportedAction> spells(JsonNode character) {
        final Stream<JsonNode> classSpells = stream(character.path("classSpells")).flatMap(entry -> stream(entry.path("spells")));
        final Stream<JsonNode> otherSpells = StreamSupport.stream(character.path("spells").spliterator(), false).flatMap(this::stream);
        return Stream.concat(classSpells, otherSpells)
                .map(spell -> spell.path("definition"))
                .filter(definition -> text(definition.path("name")) != null)
                .sorted(Comparator.comparingInt((JsonNode definition) -> definition.path("level").asInt())
                        .thenComparing(definition -> text(definition.path("name"))))
                .map(definition -> ImportedAction.of(ActionKind.SPELL, text(definition.path("name"))))
                .toList();
    }

    private List<ImportedAction> features(JsonNode character) {
        final Stream<JsonNode> classFeatures = stream(character.path("classes")).flatMap(this::featuresUpToLevel);
        final Stream<JsonNode> racialTraits = stream(character.path("race").path("racialTraits")).map(this::definitionOf);
        final Stream<JsonNode> feats = stream(character.path("feats")).map(this::definitionOf);
        return Stream.of(classFeatures, racialTraits, feats).flatMap(features -> features)
                .filter(definition -> !definition.path("hideInSheet").asBoolean())
                .map(definition -> text(definition.path("name")))
                .filter(name -> name != null && !BUILD_ENTRIES.contains(name.toLowerCase(Locale.ROOT)))
                .map(name -> ImportedAction.of(ActionKind.FEATURE, name))
                .toList();
    }

    // The list holds the features of all levels; the sheet shows those the character has reached.
    private Stream<JsonNode> featuresUpToLevel(JsonNode characterClass) {
        final int level = characterClass.path("level").asInt();
        return Stream.concat(stream(characterClass.path("classFeatures")),
                        stream(characterClass.path("subclassDefinition").path("classFeatures")))
                .map(this::definitionOf)
                .filter(definition -> definition.path("requiredLevel").asInt() <= level)
                .sorted(Comparator.comparingInt(definition -> definition.path("requiredLevel").asInt()));
    }

    // Class features of the class and feats wrap the definition; subclass features are the definition itself.
    private JsonNode definitionOf(JsonNode entry) {
        return entry.has("definition") ? entry.path("definition") : entry;
    }

    private List<ImportedAction> attacks(JsonNode character, AbilityScores abilities, int proficiency) {
        final int strength = AbilityScores.modifierOf(abilities.strength());
        final int dexterity = AbilityScores.modifierOf(abilities.dexterity());
        final List<ImportedAction> attacks = new ArrayList<>(equippedItems(character)
                .map(item -> item.path("definition"))
                .filter(definition -> "Weapon".equals(text(definition.path("filterType"))))
                .map(definition -> weaponAttack(definition, strength, dexterity, proficiency))
                .toList());
        attacks.add(new ImportedAction(ActionKind.ATTACK, UNARMED_STRIKE, strength + proficiency,
                String.valueOf(Math.max(1, 1 + strength)), DamageType.BLUDGEONING));
        return attacks;
    }

    // Proficiency is assumed: D&D Beyond lists weapons on the sheet the character can use.
    private ImportedAction weaponAttack(JsonNode definition, int strength, int dexterity, int proficiency) {
        final boolean finesse = stream(definition.path("properties"))
                .anyMatch(property -> "Finesse".equals(text(property.path("name"))));
        final boolean ranged = definition.path("attackType").asInt() == RANGED_ATTACK;
        final int abilityModifier = ranged ? dexterity : finesse ? Math.max(strength, dexterity) : strength;
        final String dice = text(definition.path("damage").path("diceString"));
        return new ImportedAction(ActionKind.ATTACK, text(definition.path("name")), abilityModifier + proficiency,
                dice == null ? null : dice + signed(abilityModifier),
                DamageType.fromEnglishName(text(definition.path("damageType"))).orElse(null));
    }

    private List<ImportedAction> actions(JsonNode character) {
        final JsonNode actions = character.path("actions");
        return StreamSupport.stream(actions.spliterator(), false)
                .flatMap(this::stream)
                .map(action -> ImportedAction.of(
                        ACTIVATION_KIND.getOrDefault(action.path("activation").path("activationType").asInt(), ActionKind.OTHER),
                        text(action.path("name"))))
                .filter(action -> action.name() != null)
                .toList();
    }

    private Stream<JsonNode> equippedItems(JsonNode character) {
        return stream(character.path("inventory")).filter(item -> item.path("equipped").asBoolean());
    }

    private int sumOf(List<JsonNode> modifiers, String type, String subType) {
        return modifiers.stream()
                .filter(modifier -> type.equals(text(modifier.path("type"))) && subType.equals(text(modifier.path("subType"))))
                .mapToInt(modifier -> modifier.path("value").asInt(0))
                .sum();
    }

    private boolean has(List<JsonNode> modifiers, String type, String subType) {
        return modifiers.stream()
                .anyMatch(modifier -> type.equals(text(modifier.path("type"))) && subType.equals(text(modifier.path("subType"))));
    }

    private String signed(int value) {
        return value == 0 ? "" : value > 0 ? "+" + value : String.valueOf(value);
    }

    private Stream<JsonNode> stream(JsonNode array) {
        return array.isArray() ? StreamSupport.stream(array.spliterator(), false) : Stream.empty();
    }

    private static String text(JsonNode node) {
        return node == null || node.isNull() || node.isMissingNode() || node.asText().isBlank() ? null : node.asText().trim();
    }

    private static Integer intOrNull(JsonNode node) {
        return node == null || node.isNull() || node.isMissingNode() || !node.canConvertToInt() ? null : node.asInt();
    }
}
