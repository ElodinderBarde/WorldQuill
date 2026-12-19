package ch.Elodin.RealmQuill.slices.notes.entity;

import java.util.Set;
import java.util.function.Predicate;
import java.util.regex.Pattern;

/**
 * Name of a note image: the name of the uploaded file without characters that break the embedding ![[name]]
 * (brackets, "|", "#") or a path, with the extension of the real format. A taken name gets a number: "karte-2.webp".
 */
public final class NoteImageName {

    private static final Pattern FORBIDDEN = Pattern.compile("[\\[\\]|#^\\\\/:*?\"<>\\p{Cntrl}]+");
    private static final Pattern SPACES = Pattern.compile("\s+");
    private static final String FALLBACK_BASE = "bild";
    private static final int FIRST_NUMBER = 2;
    private static final Set<String> KNOWN_EXTENSIONS = Set.of("png", "jpg", "jpeg", "webp", "gif");

    private NoteImageName() {
    }

    /** taken: true for a name that another image of the user has. */
    public static String of(String uploadedName, String extension, Predicate<String> taken) {
        final String base = baseOf(uploadedName, extension);
        String candidate = base + "." + extension;
        for (int number = FIRST_NUMBER; taken.test(candidate); ++number) {
            candidate = base + "-" + number + "." + extension;
        }
        return candidate;
    }

    private static String baseOf(String uploadedName, String extension) {
        String base = uploadedName == null ? "" : uploadedName.trim();
        final int dot = base.lastIndexOf('.');
        if (dot > 0 && KNOWN_EXTENSIONS.contains(base.substring(dot + 1).toLowerCase())) {
            base = base.substring(0, dot);
        }
        base = SPACES.matcher(FORBIDDEN.matcher(base).replaceAll("-")).replaceAll(" ").trim();
        // Room for "-999" and the extension.
        final int maxBase = NoteImage.MAX_FILE_NAME_LENGTH - extension.length() - 5;
        if (base.length() > maxBase) {
            base = base.substring(0, maxBase).trim();
        }
        return base.isEmpty() || base.startsWith(".") ? FALLBACK_BASE : base;
    }
}
