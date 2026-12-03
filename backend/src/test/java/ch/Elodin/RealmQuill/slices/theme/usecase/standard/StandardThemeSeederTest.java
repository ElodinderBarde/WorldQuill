package ch.Elodin.RealmQuill.slices.theme.usecase.standard;

import ch.Elodin.RealmQuill.core.usecase.image.ImageStorage;
import ch.Elodin.RealmQuill.core.usecase.image.ImageType;
import ch.Elodin.RealmQuill.core.usecase.image.StoredImage;
import ch.Elodin.RealmQuill.slices.theme.adapter.json.JacksonThemeValuesCodec;
import ch.Elodin.RealmQuill.slices.theme.entity.StandardTheme;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class StandardThemeSeederTest {

    private static final String LINK = "https://bilder.example/wald.jpg";
    private static final String OTHER_LINK = "https://bilder.example/eis.jpg";
    private static final StoredImage IMAGE = new StoredImage(new byte[] {1, 2, 3}, ImageType.JPEG);

    private final List<StandardThemeDefinition> definitions = new ArrayList<>();
    private final List<StandardTheme> stored = new ArrayList<>();
    private final StandardThemeGateway gateway = mock(StandardThemeGateway.class);
    private final ImageStorage imageStorage = mock(ImageStorage.class);
    private final ImageDownloader downloader = mock(ImageDownloader.class);
    private final StandardThemeSeeder seeder = new StandardThemeSeeder(() -> List.copyOf(definitions), gateway,
            imageStorage, downloader, new JacksonThemeValuesCodec(new ObjectMapper()),
            Clock.fixed(Instant.EPOCH, ZoneOffset.UTC));

    StandardThemeSeederTest() {
        when(gateway.findAll()).thenAnswer(call -> List.copyOf(stored));
        when(gateway.save(any())).thenAnswer(call -> {
            final StandardTheme theme = call.getArgument(0);
            if (!stored.contains(theme)) {
                stored.add(theme);
            }
            return theme;
        });
    }

    @Test
    void createsThemesInFileOrder_withLinkForTheDownload() {
        definitions.add(new StandardThemeDefinition("Standard", Map.of()));
        definitions.add(new StandardThemeDefinition("Wald", Map.of("page-bg-image", LINK, "radius", "4px")));

        seeder.synchronize();

        assertEquals(2, stored.size());
        assertEquals(0, stored.get(0).getSortOrder());
        assertNull(stored.get(0).getImageSourceUrl());
        assertEquals("Wald", stored.get(1).getName());
        assertEquals(1, stored.get(1).getSortOrder());
        assertEquals(LINK, stored.get(1).getImageSourceUrl());
        assertEquals("{\"page-bg-image\":\"" + LINK + "\",\"radius\":\"4px\"}", stored.get(1).getValuesJson());
    }

    @Test
    void unchangedFile_isNotWrittenAgain() {
        definitions.add(new StandardThemeDefinition("Wald", Map.of("radius", "4px")));
        seeder.synchronize();
        final Instant firstWrite = stored.get(0).getUpdatedAt();
        stored.get(0).setUpdatedAt(null);

        seeder.synchronize();

        assertNull(stored.get(0).getUpdatedAt(), "same hash: the seeder must not touch the row");
        assertEquals(Instant.EPOCH, firstWrite);
    }

    @Test
    void changedLink_deletesTheOldCopy() {
        definitions.add(new StandardThemeDefinition("Eis", Map.of("page-bg-image", LINK)));
        seeder.synchronize();
        stored.get(0).setImageKey("alt.jpg");

        definitions.set(0, new StandardThemeDefinition("Eis", Map.of("page-bg-image", OTHER_LINK)));
        seeder.synchronize();

        verify(imageStorage).delete("alt.jpg");
        assertNull(stored.get(0).getImageKey());
        assertEquals(OTHER_LINK, stored.get(0).getImageSourceUrl());
    }

    @Test
    void otherValueChanged_keepsTheDownloadedCopy() {
        definitions.add(new StandardThemeDefinition("Eis", Map.of("page-bg-image", LINK, "radius", "4px")));
        seeder.synchronize();
        stored.get(0).setImageKey("bild.jpg");

        definitions.set(0, new StandardThemeDefinition("Eis", Map.of("page-bg-image", LINK, "radius", "8px")));
        seeder.synchronize();

        verify(imageStorage, never()).delete(any());
        assertEquals("bild.jpg", stored.get(0).getImageKey());
    }

    @Test
    void missingFile_deletesThemeAndImage() {
        final StandardTheme old = new StandardTheme();
        old.setName("Nacht");
        old.setImageKey("nacht.jpg");
        stored.add(old);

        seeder.synchronize();

        verify(imageStorage).delete("nacht.jpg");
        verify(gateway).delete(old);
    }

    @Test
    void onlyHttpsLinksAreDownloaded() {
        definitions.add(new StandardThemeDefinition("A", Map.of("page-bg-image", "none")));
        definitions.add(new StandardThemeDefinition("B", Map.of("page-bg-image", "data:image/png;base64,AAAA")));
        definitions.add(new StandardThemeDefinition("C", Map.of("page-bg-image", "http://unsicher.example/x.jpg")));

        seeder.synchronize();

        stored.forEach(theme -> assertNull(theme.getImageSourceUrl(), theme.getName()));
    }

    @Test
    void download_storesTheCopy_failedDownloadKeepsTheLink() {
        final StandardTheme loaded = themeWithLink(LINK);
        final StandardTheme failed = themeWithLink(OTHER_LINK);
        when(gateway.findWithMissingBackground()).thenReturn(List.of(loaded, failed));
        when(downloader.download(LINK)).thenReturn(Optional.of(IMAGE));
        when(downloader.download(OTHER_LINK)).thenReturn(Optional.empty());
        when(imageStorage.store(IMAGE)).thenReturn("neu.jpg");

        seeder.downloadMissingBackgrounds();

        assertEquals("neu.jpg", loaded.getImageKey());
        assertNull(failed.getImageKey());
        assertEquals(OTHER_LINK, failed.getImageSourceUrl());
        verify(gateway, never()).save(failed);
    }

    private static StandardTheme themeWithLink(String link) {
        final StandardTheme theme = new StandardTheme();
        theme.setImageSourceUrl(link);
        return theme;
    }
}
