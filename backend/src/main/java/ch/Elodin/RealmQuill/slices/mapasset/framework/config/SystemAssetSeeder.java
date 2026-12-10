package ch.Elodin.RealmQuill.slices.mapasset.framework.config;

import ch.Elodin.RealmQuill.slices.mapasset.usecase.MapAssetInteractor;
import ch.Elodin.RealmQuill.slices.mapasset.usecase.model.SystemAssetDefinition;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.io.ClassPathResource;

import java.io.IOException;
import java.io.InputStream;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Imports the shipped SVG assets (resources/map-assets, list in manifest.json) at every start. They run through the
 * same import as uploads. A changed file becomes a new revision; an unchanged file changes nothing.
 * A broken entry is logged and skipped: the application still starts.
 */
public class SystemAssetSeeder implements ApplicationRunner {

    private static final Logger LOG = LoggerFactory.getLogger(SystemAssetSeeder.class);
    private static final String FOLDER = "map-assets/";
    private static final String MANIFEST = FOLDER + "manifest.json";

    private final MapAssetInteractor assets;
    private final ObjectMapper objectMapper;

    public SystemAssetSeeder(MapAssetInteractor assets, ObjectMapper objectMapper) {
        this.assets = assets;
        this.objectMapper = objectMapper;
    }

    @Override
    public void run(ApplicationArguments arguments) throws IOException {
        final List<SystemAssetDefinition> definitions;
        try (InputStream manifest = new ClassPathResource(MANIFEST).getInputStream()) {
            definitions = objectMapper.readValue(manifest, new TypeReference<>() { });
        }
        final long changed = definitions.stream().filter(this::importOne).count();
        final long retired = assets.retireMissingSystemAssets(
                definitions.stream().map(SystemAssetDefinition::key).collect(Collectors.toSet()));
        LOG.info("System-Assets: {} geprüft, {} neu oder geändert, {} ausgemustert.", definitions.size(), changed, retired);
    }

    private boolean importOne(SystemAssetDefinition definition) {
        try (InputStream file = new ClassPathResource(FOLDER + definition.file()).getInputStream()) {
            return assets.importSystemAsset(definition, file.readAllBytes());
        } catch (IOException | RuntimeException e) {
            LOG.warn("System-Asset {} übersprungen: {}", definition.key(), e.getMessage());
            return false;
        }
    }
}
