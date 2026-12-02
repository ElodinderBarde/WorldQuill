package ch.Elodin.RealmQuill.slices.sourceaccess.entity;

import java.util.Collection;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * Source books whose content (monsters, items, PDF pages) a user may see. The content comes from books the
 * owner of the server has bought, so it is not public. Entries without source book are own creations
 * (homebrew) and are visible to everybody. Names are compared without case and outer spaces.
 */
public final class SourceGrant {

    /** Entry in the access file that grants every source book. */
    public static final String ALL_SOURCES = "*";

    private static final SourceGrant EVERYTHING = new SourceGrant(true, Set.of());

    private final boolean everything;
    private final Set<String> sources;

    private SourceGrant(boolean everything, Set<String> sources) {
        this.everything = everything;
        this.sources = sources;
    }

    public static SourceGrant everything() {
        return EVERYTHING;
    }

    /** Sources of the user plus the sources that are public for all users (for example "Homebrew"). */
    public static SourceGrant of(Collection<String> userSources, Collection<String> publicSources) {
        if (userSources.stream().anyMatch(source -> source != null && ALL_SOURCES.equals(source.trim()))) {
            return EVERYTHING;
        }
        final Set<String> normalized = Stream.concat(userSources.stream(), publicSources.stream())
                .map(SourceGrant::normalize)
                .filter(source -> !source.isEmpty())
                .collect(Collectors.toUnmodifiableSet());
        return new SourceGrant(false, normalized);
    }

    public boolean allows(String sourceBook) {
        final String source = normalize(sourceBook);
        return everything || source.isEmpty() || sources.contains(source);
    }

    private static String normalize(String source) {
        return source == null ? "" : source.trim().toLowerCase(Locale.ROOT);
    }
}
