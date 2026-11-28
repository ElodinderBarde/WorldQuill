package ch.Elodin.RealmQuill.slices.theme.usecase;

import ch.Elodin.RealmQuill.slices.theme.adapter.json.JacksonThemeValuesCodec;
import ch.Elodin.RealmQuill.slices.theme.entity.UserTheme;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class UserThemeInteractorTest {

    private final UserThemeGateway gateway = mock(UserThemeGateway.class);
    private final UserThemeInteractor interactor = new UserThemeInteractor(gateway,
            new JacksonThemeValuesCodec(new ObjectMapper()), Clock.fixed(Instant.EPOCH, ZoneOffset.UTC));

    @Test
    void savesNewTheme_andReplacesSameName() {
        when(gateway.save(any())).thenAnswer(call -> call.getArgument(0));
        when(gateway.findByName("Taverne")).thenReturn(Optional.empty());

        final ThemeDTO saved = interactor.save(" Taverne ", Map.of("accent-color", "#aa3300"));
        assertEquals("Taverne", saved.name());
        assertEquals("#aa3300", saved.values().get("accent-color"));

        final UserTheme existing = new UserTheme();
        when(gateway.findByName("Taverne")).thenReturn(Optional.of(existing));
        interactor.save("Taverne", Map.of("radius", "2px"));
        assertEquals("{\"radius\":\"2px\"}", existing.getValuesJson());
    }

    @Test
    void rejectsBadInput() {
        assertThrows(IllegalArgumentException.class, () -> interactor.save(" ", Map.of()));
        assertThrows(IllegalArgumentException.class, () -> interactor.save("X", Map.of("Bad Key", "1")));
        assertThrows(IllegalArgumentException.class, () -> interactor.save("X", Map.of("text-color", "</style><script>")));
        assertThrows(IllegalArgumentException.class, () -> interactor.save("X", null));
    }
}
