package ch.Elodin.RealmQuill.slices.settlement.usecase;

import java.util.Locale;

/** Comparison key of shop names: "Zum  goldenen Krug " and "zum Goldenen Krug" are the same shop name. */
final class ShopNameKey {

    private ShopNameKey() {
    }

    static String of(String name) {
        return name == null ? "" : name.strip().replaceAll("\\s+", " ").toLowerCase(Locale.ROOT);
    }
}
