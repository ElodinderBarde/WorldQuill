package ch.Elodin.RealmQuill.slices.theme.usecase.standard;

import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.core.usecase.image.ImageStorage;
import ch.Elodin.RealmQuill.core.usecase.image.ImageType;
import ch.Elodin.RealmQuill.core.usecase.image.StoredImage;
import ch.Elodin.RealmQuill.slices.theme.adapter.json.JacksonThemeValuesCodec;
import ch.Elodin.RealmQuill.slices.theme.entity.StandardTheme;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class StandardThemeInteractorTest {

    private static final StoredImage IMAGE = new StoredImage(new byte[] {1}, ImageType.WEBP);

    private final StandardThemeGateway gateway = mock(StandardThemeGateway.class);
    private final ImageStorage imageStorage = mock(ImageStorage.class);
    private final StandardThemeInteractor interactor = new StandardThemeInteractor(gateway, imageStorage,
            new JacksonThemeValuesCodec(new ObjectMapper()));

    @Test
    void backgroundPath_onlyWithStoredCopy_andWithVersion() {
        final StandardTheme withCopy = theme(3, "bild.webp");
        final StandardTheme withoutCopy = theme(4, null);
        when(gateway.findAllOrdered()).thenReturn(List.of(withCopy, withoutCopy));

        final List<StandardThemeDTO> themes = interactor.getAll();

        assertEquals("/api/themes/standard/3/background?v=bild.webp", themes.get(0).backgroundPath());
        assertEquals("#123456", themes.get(0).values().get("accent-color"));
        assertNull(themes.get(1).backgroundPath());
    }

    @Test
    void background_withKeyAsVersion() {
        when(gateway.getById(3)).thenReturn(theme(3, "bild.webp"));
        when(imageStorage.load("bild.webp")).thenReturn(Optional.of(IMAGE));

        final ThemeBackground background = interactor.getBackground(3);

        assertEquals(IMAGE, background.image());
        assertEquals("bild.webp", background.version());
    }

    @Test
    void background_missing_isNotFound() {
        when(gateway.getById(4)).thenReturn(theme(4, null));
        when(gateway.getById(5)).thenReturn(theme(5, "weg.webp"));
        when(imageStorage.load("weg.webp")).thenReturn(Optional.empty());

        assertThrows(NotFoundException.class, () -> interactor.getBackground(4));
        assertThrows(NotFoundException.class, () -> interactor.getBackground(5));
    }

    private static StandardTheme theme(int id, String imageKey) {
        final StandardTheme theme = new StandardTheme();
        theme.setId(id);
        theme.setName("Theme " + id);
        theme.setValuesJson("{\"accent-color\":\"#123456\"}");
        theme.setImageKey(imageKey);
        return theme;
    }
}
