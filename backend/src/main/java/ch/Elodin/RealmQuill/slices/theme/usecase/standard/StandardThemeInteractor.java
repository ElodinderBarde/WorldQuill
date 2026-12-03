package ch.Elodin.RealmQuill.slices.theme.usecase.standard;

import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.core.usecase.image.ImageStorage;
import ch.Elodin.RealmQuill.slices.theme.entity.StandardTheme;
import ch.Elodin.RealmQuill.slices.theme.usecase.ThemeValuesCodec;

import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/** Read access to the standard themes for all users (also before the login, for the login page). */
public class StandardThemeInteractor {

    private static final String BACKGROUND_NAME = "Hintergrundbild";
    private static final String BACKGROUND_PATH = "/api/themes/standard/%d/background?v=%s";

    private final StandardThemeGateway gateway;
    private final ImageStorage imageStorage;
    private final ThemeValuesCodec codec;

    public StandardThemeInteractor(StandardThemeGateway gateway, ImageStorage imageStorage, ThemeValuesCodec codec) {
        this.gateway = gateway;
        this.imageStorage = imageStorage;
        this.codec = codec;
    }

    @Transactional(readOnly = true)
    public List<StandardThemeDTO> getAll() {
        return gateway.findAllOrdered().stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public ThemeBackground getBackground(int themeId) {
        final StandardTheme theme = gateway.getById(themeId);
        if (theme.getImageKey() == null) {
            throw new NotFoundException(BACKGROUND_NAME, themeId);
        }
        return imageStorage.load(theme.getImageKey())
                .map(image -> new ThemeBackground(image, theme.getImageKey()))
                .orElseThrow(() -> new NotFoundException(BACKGROUND_NAME, themeId));
    }

    private StandardThemeDTO toDto(StandardTheme theme) {
        final String backgroundPath = theme.getImageKey() == null
                ? null
                : BACKGROUND_PATH.formatted(theme.getId(), theme.getImageKey());
        return new StandardThemeDTO(theme.getId(), theme.getName(), codec.read(theme.getValuesJson()), backgroundPath);
    }
}
