package ch.Elodin.RealmQuill.slices.sourceaccess.framework.file;

import ch.Elodin.RealmQuill.slices.sourceaccess.entity.SourceGrant;
import ch.Elodin.RealmQuill.slices.sourceaccess.usecase.SourceGrantGateway;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.attribute.FileTime;
import java.util.List;
import java.util.Map;

/**
 * Reads the access file, for example:
 * <pre>
 * { "publicSources": ["Homebrew"], "users": { "Mira": ["Monster Manual"], "Tom": ["*"] } }
 * </pre>
 * The file is read again when it changes, so a new grant needs no restart. A missing or broken file
 * grants only the public sources: the books stay protected.
 */
public class JsonSourceGrantFile implements SourceGrantGateway {

    private static final Logger LOG = LoggerFactory.getLogger(JsonSourceGrantFile.class);
    private static final AccessFile NO_GRANTS = new AccessFile(List.of(), Map.of());

    /** Content of the file; missing lists count as empty. */
    record AccessFile(List<String> publicSources, Map<String, List<String>> users) {
        AccessFile {
            publicSources = publicSources == null ? List.of() : List.copyOf(publicSources);
            users = users == null ? Map.of() : Map.copyOf(users);
        }
    }

    private record Snapshot(FileTime modified, AccessFile content) {
    }

    private final Path file;
    private final ObjectMapper objectMapper;
    private volatile Snapshot snapshot = new Snapshot(null, NO_GRANTS);

    public JsonSourceGrantFile(Path file, ObjectMapper objectMapper) {
        this.file = file;
        this.objectMapper = objectMapper;
    }

    @Override
    public SourceGrant grantFor(String username) {
        final AccessFile content = currentContent();
        final List<String> userSources = content.users().get(username);
        return SourceGrant.of(userSources == null ? List.of() : userSources, content.publicSources());
    }

    private AccessFile currentContent() {
        final FileTime modified = lastModified();
        if (modified == null) {
            return NO_GRANTS;
        }
        final Snapshot known = snapshot;
        if (modified.equals(known.modified())) {
            return known.content();
        }
        final AccessFile content = read();
        snapshot = new Snapshot(modified, content);
        return content;
    }

    private FileTime lastModified() {
        try {
            return Files.getLastModifiedTime(file);
        } catch (IOException missing) {
            return null;
        }
    }

    private AccessFile read() {
        try {
            final AccessFile content = objectMapper.readValue(file.toFile(), AccessFile.class);
            LOG.info("Zugriffsdatei fuer Quellbuecher gelesen: {} ({} Benutzer)", file, content.users().size());
            return content;
        } catch (IOException broken) {
            LOG.error("Zugriffsdatei {} ist nicht lesbar; nur oeffentliche Quellen sind sichtbar: {}", file, broken.getMessage());
            return NO_GRANTS;
        }
    }
}
