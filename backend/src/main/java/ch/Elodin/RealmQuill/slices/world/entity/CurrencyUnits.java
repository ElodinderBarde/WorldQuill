package ch.Elodin.RealmQuill.slices.world.entity;

import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.regex.Pattern;

/** Rules for the units of an own currency. Returns the units cleaned and ordered from the largest value down. */
public final class CurrencyUnits {

    public static final int MAX_UNITS = 8;
    public static final int MAX_CODE_LENGTH = 6;
    public static final int MAX_NAME_LENGTH = 40;
    // Letters only: the price input reads "2 KR 5 HE", digits in a code would make it ambiguous.
    private static final Pattern CODE = Pattern.compile("\\p{L}{1," + MAX_CODE_LENGTH + "}");

    private CurrencyUnits() {
    }

    public static List<CurrencyUnit> validated(List<CurrencyUnit> units) {
        if (units == null || units.isEmpty()) {
            throw new IllegalArgumentException("Eine eigene Währung braucht mindestens eine Einheit.");
        }
        if (units.size() > MAX_UNITS) {
            throw new IllegalArgumentException("Eine Währung hat höchstens " + MAX_UNITS + " Einheiten.");
        }
        final Set<String> codes = new HashSet<>();
        final Set<Integer> values = new HashSet<>();
        final List<CurrencyUnit> cleaned = units.stream().map(CurrencyUnits::cleaned).toList();
        cleaned.forEach(unit -> {
            if (!codes.add(unit.code().toUpperCase(Locale.ROOT))) {
                throw new IllegalArgumentException("Das Kürzel „" + unit.code() + "“ kommt zweimal vor.");
            }
            if (!values.add(unit.copper())) {
                throw new IllegalArgumentException("Zwei Einheiten haben denselben Wert (" + unit.copper() + " KM).");
            }
        });
        return cleaned.stream().sorted(Comparator.comparingInt(CurrencyUnit::copper).reversed()).toList();
    }

    private static CurrencyUnit cleaned(CurrencyUnit unit) {
        if (unit == null) {
            throw new IllegalArgumentException("Eine Einheit ist leer.");
        }
        final String code = unit.code() == null ? "" : unit.code().trim();
        final String name = unit.name() == null ? "" : unit.name().trim();
        if (!CODE.matcher(code).matches()) {
            throw new IllegalArgumentException("Das Kürzel „" + code + "“ hat 1 bis " + MAX_CODE_LENGTH + " Buchstaben.");
        }
        if (name.isEmpty() || name.length() > MAX_NAME_LENGTH) {
            throw new IllegalArgumentException("Der Name der Einheit „" + code + "“ hat 1 bis " + MAX_NAME_LENGTH + " Zeichen.");
        }
        if (unit.copper() < 1) {
            throw new IllegalArgumentException("Der Wert der Einheit „" + code + "“ ist mindestens 1 KM.");
        }
        return new CurrencyUnit(code, name, unit.copper());
    }
}
