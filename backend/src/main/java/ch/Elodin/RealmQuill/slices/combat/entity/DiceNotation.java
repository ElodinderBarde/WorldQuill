package ch.Elodin.RealmQuill.slices.combat.entity;

import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Hit points as dice notation: "2d8+4" (also "2w8+4", the German W for Würfel) or a fixed number ("11").
 * count: number of dice (0 for a fixed number); sides: sides of a die; modifier: added after the roll.
 */
public record DiceNotation(int count, int sides, int modifier) {

    static final int MAX_DICE = 100;
    static final int MIN_SIDES = 2;
    static final int MAX_SIDES = 100;
    static final int MAX_MODIFIER = 9999;

    private static final Pattern DICE = Pattern.compile("(\\d{1,3})\\s*[dDwW]\\s*(\\d{1,3})\\s*(?:([+-])\\s*(\\d{1,4}))?");
    private static final Pattern FIXED = Pattern.compile("\\d{1,4}");

    /** Empty for a text that is no valid notation (wrong form or values out of range). */
    public static Optional<DiceNotation> parse(String text) {
        if (text == null) {
            return Optional.empty();
        }
        final String trimmed = text.trim();
        if (FIXED.matcher(trimmed).matches()) {
            final int fixed = Integer.parseInt(trimmed);
            return fixed >= 1 ? Optional.of(new DiceNotation(0, 0, fixed)) : Optional.empty();
        }
        final Matcher matcher = DICE.matcher(trimmed);
        if (!matcher.matches()) {
            return Optional.empty();
        }
        final int count = Integer.parseInt(matcher.group(1));
        final int sides = Integer.parseInt(matcher.group(2));
        final int amount = matcher.group(4) == null ? 0 : Integer.parseInt(matcher.group(4));
        final int modifier = "-".equals(matcher.group(3)) ? -amount : amount;
        if (count < 1 || count > MAX_DICE || sides < MIN_SIDES || sides > MAX_SIDES || Math.abs(modifier) > MAX_MODIFIER) {
            return Optional.empty();
        }
        return Optional.of(new DiceNotation(count, sides, modifier));
    }

    /** Normal form for storage: "2d8+4", "2d8-1", "3d6" or "11". */
    public String text() {
        if (count == 0) {
            return Integer.toString(modifier);
        }
        final String dice = count + "d" + sides;
        if (modifier == 0) {
            return dice;
        }
        return dice + (modifier > 0 ? "+" : "") + modifier;
    }
}
