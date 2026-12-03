package ch.Elodin.RealmQuill.slices.theme.usecase.standard;

import ch.Elodin.RealmQuill.core.usecase.image.ImageStorage;
import ch.Elodin.RealmQuill.slices.theme.entity.StandardTheme;
import ch.Elodin.RealmQuill.slices.theme.usecase.ThemeValuesCodec;

import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Clock;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.TreeMap;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * Brings the table standard_theme to the state of the theme source (at every application start).
 * <ul>
 *   <li>New file: new theme. Changed file (other hash): the theme is updated. Missing file: the theme is deleted.</li>
 *   <li>Background image: a changed link deletes the stored copy; {@link #downloadMissingBackgrounds()} loads the
 *       new one. Until then the link applies, so a failed download never removes the background.</li>
 * </ul>
 */
public class StandardThemeSeeder {

    static final String BACKGROUND_KEY = "page-bg-image";
    private static final String HASH_ALGORITHM = "SHA-256";
    private static final String HTTPS_PREFIX = "https://";

    private final StandardThemeSource source;
    private final StandardThemeGateway gateway;
    private final ImageStorage imageStorage;
    private final ImageDownloader downloader;
    private final ThemeValuesCodec codec;
    private final Clock clock;

    public StandardThemeSeeder(StandardThemeSource source, StandardThemeGateway gateway, ImageStorage imageStorage,
                               ImageDownloader downloader, ThemeValuesCodec codec, Clock clock) {
        this.source = source;
        this.gateway = gateway;
        this.imageStorage = imageStorage;
        this.downloader = downloader;
        this.codec = codec;
        this.clock = clock;
    }

    @Transactional
    public void synchronize() {
        final List<StandardThemeDefinition> definitions = source.load();
        final Map<String, StandardTheme> stored = gateway.findAll().stream()
                .collect(Collectors.toMap(StandardTheme::getName, Function.identity()));
        for (int sortOrder = 0; sortOrder < definitions.size(); ++sortOrder) {
            final StandardThemeDefinition definition = definitions.get(sortOrder);
            final StandardTheme theme = stored.remove(definition.name());
            apply(definition, sortOrder, theme == null ? new StandardTheme() : theme);
        }
        stored.values().forEach(this::remove);
    }

    /** Loads the images of all themes without stored copy. Slow (network): runs outside the application start. */
    public void downloadMissingBackgrounds() {
        for (final StandardTheme theme : gateway.findWithMissingBackground()) {
            downloader.download(theme.getImageSourceUrl()).ifPresent(image -> {
                theme.setImageKey(imageStorage.store(image));
                gateway.save(theme);
            });
        }
    }

    private void apply(StandardThemeDefinition definition, int sortOrder, StandardTheme theme) {
        // TreeMap: the same values give the same JSON and hash, whatever the order in the file.
        final String valuesJson = codec.write(new TreeMap<>(definition.values()));
        final String hash = hash(definition.name() + '\n' + sortOrder + '\n' + valuesJson);
        if (hash.equals(theme.getContentHash())) {
            return;
        }
        final String imageUrl = downloadableUrl(definition.values().get(BACKGROUND_KEY));
        if (!Objects.equals(imageUrl, theme.getImageSourceUrl())) {
            deleteStoredImage(theme);
            theme.setImageSourceUrl(imageUrl);
        }
        theme.setName(definition.name());
        theme.setSortOrder(sortOrder);
        theme.setValuesJson(valuesJson);
        theme.setContentHash(hash);
        theme.setUpdatedAt(clock.instant());
        gateway.save(theme);
    }

    private void remove(StandardTheme theme) {
        deleteStoredImage(theme);
        gateway.delete(theme);
    }

    private void deleteStoredImage(StandardTheme theme) {
        if (theme.getImageKey() != null) {
            imageStorage.delete(theme.getImageKey());
            theme.setImageKey(null);
        }
    }

    // Only https links are downloaded; "none", paths of the frontend and data URLs stay as they are.
    private static String downloadableUrl(String value) {
        return value != null && value.startsWith(HTTPS_PREFIX) ? value : null;
    }

    private static String hash(String text) {
        try {
            final byte[] digest = MessageDigest.getInstance(HASH_ALGORITHM).digest(text.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("Jede Java-Laufzeit muss " + HASH_ALGORITHM + " anbieten", e);
        }
    }
}
