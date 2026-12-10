package ch.Elodin.RealmQuill.slices.map.entity;

import java.util.List;
import java.util.Map;

/**
 * Checks of the map document that the backend makes. The backend does not interpret elements: the editor owns the
 * inner structure. It checks only the version of the schema, the list of layers and the size.
 */
public final class MapDocumentRules {

    public static final int CURRENT_SCHEMA_VERSION = 1;
    static final String SCHEMA_VERSION = "schemaVersion";
    static final String LAYERS = "layers";
    // Rough size of a number or a literal in JSON; the estimate only has to stop very large documents.
    private static final int SCALAR_SIZE = 12;
    private static final int QUOTES = 2;

    private MapDocumentRules() {
    }

    /** Throws IllegalArgumentException with a German message for the user. */
    public static void requireValid(Map<String, Object> document, long maxChars) {
        if (document == null) {
            throw new IllegalArgumentException("Das Kartendokument fehlt.");
        }
        if (!(document.get(SCHEMA_VERSION) instanceof Number version) || version.intValue() < 1
                || version.intValue() > CURRENT_SCHEMA_VERSION) {
            throw new IllegalArgumentException("Unbekannte Version des Kartendokuments: " + document.get(SCHEMA_VERSION));
        }
        if (!(document.get(LAYERS) instanceof List<?>)) {
            throw new IllegalArgumentException("Das Kartendokument hat keine Ebenenliste.");
        }
        if (estimatedSize(document) > maxChars) {
            throw new IllegalArgumentException("Die Karte ist zu gross zum Speichern. Bitte Elemente entfernen.");
        }
    }

    /** Approximate number of characters of the document as JSON. */
    static long estimatedSize(Object value) {
        if (value instanceof Map<?, ?> map) {
            long size = QUOTES;
            for (final Map.Entry<?, ?> entry : map.entrySet()) {
                size += String.valueOf(entry.getKey()).length() + QUOTES + 1 + estimatedSize(entry.getValue()) + 1;
            }
            return size;
        }
        if (value instanceof List<?> list) {
            return QUOTES + list.stream().mapToLong(item -> estimatedSize(item) + 1).sum();
        }
        if (value instanceof String text) {
            return text.length() + QUOTES;
        }
        return SCALAR_SIZE;
    }
}
