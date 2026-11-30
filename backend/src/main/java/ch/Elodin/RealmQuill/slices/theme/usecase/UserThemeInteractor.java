package ch.Elodin.RealmQuill.slices.theme.usecase;

import ch.Elodin.RealmQuill.slices.theme.entity.UserTheme;

import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;

/**
 * Own themes of the user. Saving under an existing name replaces that theme (the dialog asks before).
 * Keys are theme tokens (a-z, digits, "-"); values are CSS texts without "<" (no markup in style values).
 */
public class UserThemeInteractor {

    static final int MAX_NAME_LENGTH = 60;
    /** A background image as data URL is the largest value (the browser limits it to 3 MB as file). */
    static final int MAX_VALUES_LENGTH = 5 * 1024 * 1024;
    private static final Pattern TOKEN_KEY = Pattern.compile("[a-z0-9-]{1,60}");

    private final UserThemeGateway gateway;
    private final ThemeValuesCodec codec;
    private final Clock clock;

    public UserThemeInteractor(UserThemeGateway gateway, ThemeValuesCodec codec, Clock clock) {
        this.gateway = gateway;
        this.codec = codec;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public List<ThemeDTO> getAll() {
        return gateway.findAllOrderedByName().stream().map(this::toDto).toList();
    }

    @Transactional
    public ThemeDTO save(String name, Map<String, String> values) {
        final String validName = validName(name);
        requireValidValues(values);
        final String json = codec.write(values);
        if (json.length() > MAX_VALUES_LENGTH) {
            throw new IllegalArgumentException("Das Theme ist zu gross (Hintergrundbild verkleinern).");
        }
        final UserTheme theme = gateway.findByName(validName).orElseGet(UserTheme::new);
        theme.setName(validName);
        theme.setValuesJson(json);
        theme.setUpdatedAt(clock.instant());
        return toDto(gateway.save(theme));
    }

    @Transactional
    public void delete(long id) {
        gateway.delete(gateway.getById(id));
    }

    private ThemeDTO toDto(UserTheme theme) {
        return new ThemeDTO(theme.getId(), theme.getName(), codec.read(theme.getValuesJson()));
    }

    static String validName(String name) {
        final String trimmed = name == null ? "" : name.trim();
        if (trimmed.isEmpty() || trimmed.length() > MAX_NAME_LENGTH) {
            throw new IllegalArgumentException("Der Name des Themes muss 1 bis " + MAX_NAME_LENGTH + " Zeichen haben.");
        }
        return trimmed;
    }

    private static void requireValidValues(Map<String, String> values) {
        if (values == null) {
            throw new IllegalArgumentException("Werte des Themes fehlen.");
        }
        values.forEach((key, value) -> {
            if (key == null || !TOKEN_KEY.matcher(key).matches() || value == null || value.contains("<")) {
                throw new IllegalArgumentException("Ungueltiger Theme-Wert: " + key);
            }
        });
    }
}
