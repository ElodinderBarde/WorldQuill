package ch.Elodin.RealmQuill.slices.player.usecase;

import java.util.Locale;
import java.util.Map;
import java.util.Optional;

/**
 * German names for the English names of the character sheets ("Variant Human" -> "Mensch").
 * The table comes from character-name-aliases.properties and can be extended without code change.
 */
public class CharacterNameAliases {

    public enum Category { RACE, CLASS, SUBCLASS, GENDER, BACKGROUND }

    private final Map<String, String> germanNames;

    /** @param germanNames key: category.name in lower case, spaces as '-', for example "race.variant-human" */
    public CharacterNameAliases(Map<String, String> germanNames) {
        this.germanNames = Map.copyOf(germanNames);
    }

    public Optional<String> germanName(Category category, String sourceName) {
        return Optional.ofNullable(germanNames.get(keyOf(category, sourceName)));
    }

    public static String keyOf(Category category, String sourceName) {
        return category.name().toLowerCase(Locale.ROOT) + "."
                + sourceName.trim().toLowerCase(Locale.ROOT).replaceAll("\\s+", "-");
    }
}
