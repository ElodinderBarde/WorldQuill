package ch.Elodin.RealmQuill.slices.shop.entity;

import java.util.Locale;

/** Key of a shop type name: lower case, umlauts as ae/oe/ue, every other sign as one underscore ("Einkauf (Diverses)"). */
public final class ShopTypeKey {

    private ShopTypeKey() {
    }

    public static String of(String name) {
        if (name == null) {
            return "";
        }
        return name.toLowerCase(Locale.ROOT)
                .replace("ä", "ae").replace("ö", "oe").replace("ü", "ue").replace("ß", "ss")
                .replaceAll("[^a-z0-9]+", "_")
                .replaceAll("^_+|_+$", "");
    }
}
