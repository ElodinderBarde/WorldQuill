package ch.Elodin.RealmQuill.slices.player.entity;

import java.net.URI;
import java.net.URISyntaxException;
import java.util.Locale;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Link to a D&D Beyond character, for example https://www.dndbeyond.com/characters/104993139.
 * Only the numeric id is taken from user input; the request address is built from it, so a link
 * can never lead the server to another host.
 */
public record DndBeyondLink(long characterId) {

    private static final String HOST = "dndbeyond.com";
    private static final Pattern CHARACTER_PATH = Pattern.compile("^/(?:profile/[^/]+/)?characters/(\\d{1,12})(?:/.*)?$");
    private static final int CHARACTER_ID_GROUP = 1;

    public DndBeyondLink {
        if (characterId <= 0) {
            throw new IllegalArgumentException("Ungueltige D&D-Beyond-Charakter-Id: " + characterId);
        }
    }

    /** Empty when the text is no link to a D&D Beyond character. */
    public static Optional<DndBeyondLink> parse(String text) {
        if (text == null || text.isBlank()) {
            return Optional.empty();
        }
        try {
            final URI uri = new URI(text.trim());
            final String host = uri.getHost() == null ? "" : uri.getHost().toLowerCase(Locale.ROOT);
            if (!host.equals(HOST) && !host.endsWith("." + HOST)) {
                return Optional.empty();
            }
            final Matcher matcher = CHARACTER_PATH.matcher(uri.getPath() == null ? "" : uri.getPath());
            return matcher.matches()
                    ? Optional.of(new DndBeyondLink(Long.parseLong(matcher.group(CHARACTER_ID_GROUP))))
                    : Optional.empty();
        } catch (URISyntaxException e) {
            return Optional.empty();
        }
    }

    /** Uniform form of the link; it identifies the character of a user (unique key with the owner). */
    public String canonicalUrl() {
        return "https://www.dndbeyond.com/characters/" + characterId;
    }
}
