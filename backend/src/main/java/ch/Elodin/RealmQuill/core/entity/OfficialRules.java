package ch.Elodin.RealmQuill.core.entity;

import java.util.Locale;

/** The official rules (German SRD 5.2.1, CC-BY-4.0): public content for all users. */
public final class OfficialRules {

    /** Source name of every official entry in the catalogs of monsters and items. */
    public static final String SOURCE_NAME = "Offizielle Grundregeln 5.2.1";

    private OfficialRules() {
    }

    /** Same comparison as the source filter: case and outer spaces do not count. */
    public static boolean isOfficial(String sourceName) {
        return sourceName != null && SOURCE_NAME.toLowerCase(Locale.ROOT).equals(sourceName.trim().toLowerCase(Locale.ROOT));
    }
}
