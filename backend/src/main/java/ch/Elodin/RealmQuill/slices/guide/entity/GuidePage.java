package ch.Elodin.RealmQuill.slices.guide.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.Arrays;
import java.util.stream.Collectors;

/** Page of the guide; the same for all users (no tenant). Pages link each other with [[Titel]]. */
@Getter @NoArgsConstructor
@Entity @Table(name = "guide_page")
public class GuidePage {

    public static final int MAX_TITLE_LENGTH = 200;
    public static final int MAX_PATH_LENGTH = 400;
    public static final int MAX_CONTENT_LENGTH = 200_000;
    public static final String SEPARATOR = "/";

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "folder_path", nullable = false, length = MAX_PATH_LENGTH)
    private String folderPath;

    @Column(name = "title", nullable = false, length = MAX_TITLE_LENGTH)
    private String title;

    @Column(name = "content", nullable = false, columnDefinition = "MEDIUMTEXT")
    private String content;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    public GuidePage(String folderPath, String title, String content, Instant updatedAt) {
        change(folderPath, title, content, updatedAt);
    }

    /** Throws IllegalArgumentException for an empty or too long title, a too long path or text. */
    public final void change(String folderPath, String title, String content, Instant updatedAt) {
        if (title == null || title.isBlank() || title.trim().length() > MAX_TITLE_LENGTH || title.contains("[") || title.contains("]")) {
            throw new IllegalArgumentException("Der Titel fehlt, ist zu lang oder enthält eckige Klammern.");
        }
        final String path = normalizedPath(folderPath);
        if (path.length() > MAX_PATH_LENGTH) {
            throw new IllegalArgumentException("Der Ordnerpfad ist zu lang.");
        }
        final String text = content == null ? "" : content;
        if (text.length() > MAX_CONTENT_LENGTH) {
            throw new IllegalArgumentException("Der Text ist zu lang.");
        }
        this.folderPath = path;
        this.title = title.trim();
        this.content = text;
        this.updatedAt = updatedAt;
    }

    /** " 01. Seiten // Spiel/ " -> "01. Seiten/Spiel": no empty parts, no spaces around the parts. */
    public static String normalizedPath(String folderPath) {
        if (folderPath == null) {
            return "";
        }
        return Arrays.stream(folderPath.replace('\\', '/').split(SEPARATOR)).map(String::trim).filter(part -> !part.isEmpty())
                .collect(Collectors.joining(SEPARATOR));
    }
}
