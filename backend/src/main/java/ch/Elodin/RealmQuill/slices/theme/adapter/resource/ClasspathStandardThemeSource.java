package ch.Elodin.RealmQuill.slices.theme.adapter.resource;

import ch.Elodin.RealmQuill.slices.theme.usecase.standard.StandardThemeDefinition;
import ch.Elodin.RealmQuill.slices.theme.usecase.standard.StandardThemeSource;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * Standard themes from the backend resources: themes/index.json lists name and file in display order; each file
 * is a theme export of the settings dialog (JSON object token -> CSS value).
 * A broken theme file is skipped with an error in the log, so it cannot stop the application start.
 */
@Component
public class ClasspathStandardThemeSource implements StandardThemeSource {

    private static final Logger LOG = LoggerFactory.getLogger(ClasspathStandardThemeSource.class);
    private static final String FOLDER = "themes/";
    private static final String INDEX_FILE = FOLDER + "index.json";
    private static final TypeReference<List<IndexEntry>> INDEX = new TypeReference<>() { };
    private static final TypeReference<Map<String, String>> VALUES = new TypeReference<>() { };

    private final ObjectMapper objectMapper;

    public ClasspathStandardThemeSource(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    @Override
    public List<StandardThemeDefinition> load() {
        return readIndex().stream().map(this::readTheme).flatMap(Optional::stream).toList();
    }

    private List<IndexEntry> readIndex() {
        try (InputStream input = new ClassPathResource(INDEX_FILE).getInputStream()) {
            return objectMapper.readValue(input, INDEX);
        } catch (IOException e) {
            throw new UncheckedIOException("Liste der Standard-Themes nicht lesbar: " + INDEX_FILE, e);
        }
    }

    private Optional<StandardThemeDefinition> readTheme(IndexEntry entry) {
        try (InputStream input = new ClassPathResource(FOLDER + entry.file()).getInputStream()) {
            return Optional.of(new StandardThemeDefinition(entry.name(), objectMapper.readValue(input, VALUES)));
        } catch (IOException e) {
            LOG.error("Standard-Theme '{}' ausgelassen: Datei {} nicht lesbar", entry.name(), entry.file(), e);
            return Optional.empty();
        }
    }

    /** Line of themes/index.json. */
    record IndexEntry(String name, String file) {
    }
}
