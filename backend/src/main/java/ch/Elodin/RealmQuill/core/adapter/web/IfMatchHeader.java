package ch.Elodin.RealmQuill.core.adapter.web;

import ch.Elodin.RealmQuill.core.usecase.ExpectedVersion;

/**
 * Reads the HTTP header If-Match as version of an entity. Accepted forms: "3" (entity tag), W/"3" and 3.
 * A missing header or "*" means: no check.
 */
public final class IfMatchHeader {

    private static final String ANY = "*";
    private static final String WEAK_PREFIX = "W/";
    private static final String QUOTE = "\"";

    private IfMatchHeader() {
    }

    public static ExpectedVersion parse(String header) {
        if (header == null || header.isBlank() || ANY.equals(header.trim())) {
            return ExpectedVersion.NONE;
        }
        final String tag = header.trim();
        final String withoutWeak = tag.startsWith(WEAK_PREFIX) ? tag.substring(WEAK_PREFIX.length()) : tag;
        final String value = withoutWeak.startsWith(QUOTE) && withoutWeak.endsWith(QUOTE) && withoutWeak.length() > 1
                ? withoutWeak.substring(1, withoutWeak.length() - 1)
                : withoutWeak;
        try {
            return ExpectedVersion.of(Long.parseLong(value));
        } catch (NumberFormatException e) {
            // Several tags or a foreign tag: the server cannot compare them with its version.
            throw new IllegalArgumentException("If-Match muss genau eine Versionsnummer enthalten: " + header);
        }
    }
}
