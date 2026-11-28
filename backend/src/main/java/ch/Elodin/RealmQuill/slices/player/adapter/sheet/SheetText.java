package ch.Elodin.RealmQuill.slices.player.adapter.sheet;

import ch.Elodin.RealmQuill.slices.player.entity.DamageType;

import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Small text rules shared by the sheet parsers. */
final class SheetText {

    private static final Pattern FIRST_NUMBER = Pattern.compile("[+-]?\\d+");
    // "1d8+1 Piercing", "1 Bludgeoning", "2d6 + 3 Fire"
    private static final Pattern DAMAGE = Pattern.compile("^([0-9d+\\-\\s]+?)\\s*([A-Za-z]+)?$");
    private static final int DICE_GROUP = 1;
    private static final int TYPE_GROUP = 2;

    private SheetText() {
    }

    /** First whole number of a text ("30 ft. (Walking)" -> 30, "+3" -> 3), or null. */
    static Integer firstNumber(String text) {
        if (text == null) {
            return null;
        }
        final Matcher matcher = FIRST_NUMBER.matcher(text);
        return matcher.find() ? Integer.valueOf(matcher.group().replace("+", "")) : null;
    }

    static String blankToNull(String text) {
        return text == null || text.isBlank() ? null : text.trim();
    }

    /** Dice part of a damage text ("1d8+1"), or null. */
    static String damageDice(String damage) {
        final Matcher matcher = DAMAGE.matcher(damage == null ? "" : damage.trim());
        return matcher.matches() ? blankToNull(matcher.group(DICE_GROUP).replace(" ", "")) : null;
    }

    static Optional<DamageType> damageType(String damage) {
        final Matcher matcher = DAMAGE.matcher(damage == null ? "" : damage.trim());
        return matcher.matches() ? DamageType.fromEnglishName(matcher.group(TYPE_GROUP)) : Optional.empty();
    }
}
