package ch.Elodin.RealmQuill.slices.player.entity;

import java.util.Arrays;
import java.util.Locale;
import java.util.Optional;

/** Damage types of the rules. Stored as code; the frontend shows the German name. */
public enum DamageType {
    ACID,
    BLUDGEONING,
    COLD,
    FIRE,
    FORCE,
    LIGHTNING,
    NECROTIC,
    PIERCING,
    POISON,
    PSYCHIC,
    RADIANT,
    SLASHING,
    THUNDER;

    /** English name as on the character sheet ("Piercing"), or empty for an unknown text. */
    public static Optional<DamageType> fromEnglishName(String name) {
        if (name == null) {
            return Optional.empty();
        }
        final String normalized = name.trim().toUpperCase(Locale.ROOT);
        return Arrays.stream(values()).filter(type -> type.name().equals(normalized)).findFirst();
    }
}
