package ch.Elodin.RealmQuill.slices.auth.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.ForbiddenException;
import ch.Elodin.RealmQuill.core.usecase.security.TokenIssuer;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.usecase.model.request.RegisterRequestDTO;

import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class AuthInteractorRegisterTest {

    private static final String CODE = "Test-Code!";
    private static final String USERNAME = "tester";
    private static final String EMAIL = "tester@example.com";
    private static final String PASSWORD = "passwort123";

    /** Stub of the port; the real comparison is tested in RegistrationPropertiesTest. */
    private record FixedCode(String code) implements RegistrationAccess {
        @Override
        public boolean isOpen() {
            return !code.isEmpty();
        }

        @Override
        public boolean accepts(String registrationCode) {
            return isOpen() && code.equals(registrationCode);
        }
    }

    private AppUserGateway userGateway;
    private NewUserInitializer newUserInitializer;

    @BeforeEach
    void setUp() {
        userGateway = mock(AppUserGateway.class);
        newUserInitializer = mock(NewUserInitializer.class);
        when(userGateway.save(any())).thenAnswer(invocation -> invocation.getArgument(0));
    }

    private AuthInteractor interactorWithCode(String serverCode) {
        final PasswordEncoder passwordEncoder = mock(PasswordEncoder.class);
        when(passwordEncoder.encode(anyString())).thenReturn("hash");
        return new AuthInteractor(userGateway, passwordEncoder, mock(TokenIssuer.class), List.of(newUserInitializer),
                new FixedCode(serverCode));
    }

    private static RegisterRequestDTO request(String registrationCode) {
        return new RegisterRequestDTO(USERNAME, EMAIL, PASSWORD, registrationCode);
    }

    @Test
    void registrationWithoutServerCodeIsClosed() {
        final AuthInteractor interactor = interactorWithCode("");

        final ForbiddenException exception =
                assertThrows(ForbiddenException.class, () -> interactor.register(request(CODE)));

        assertEquals(AuthInteractor.REGISTRATION_CLOSED, exception.getMessage());
        assertFalse(interactor.isRegistrationOpen());
        verify(userGateway, never()).save(any());
    }

    @Test
    void wrongCodeIsRejectedBeforeTheAccountLookup() {
        final AuthInteractor interactor = interactorWithCode(CODE);

        final ForbiddenException exception =
                assertThrows(ForbiddenException.class, () -> interactor.register(request("falsch")));

        assertEquals(AuthInteractor.REGISTRATION_CODE_INVALID, exception.getMessage());
        verify(userGateway, never()).existsByUsername(anyString());
        verify(userGateway, never()).save(any());
    }

    @Test
    void missingCodeIsRejected() {
        final AuthInteractor interactor = interactorWithCode(CODE);

        assertThrows(ForbiddenException.class, () -> interactor.register(request(null)));
        verify(userGateway, never()).save(any());
    }

    @Test
    void correctCodeCreatesTheAccount() {
        final AuthInteractor interactor = interactorWithCode(CODE);

        final AppUser user = interactor.register(request(CODE));

        assertEquals(USERNAME, user.getUsername());
        assertTrue(interactor.isRegistrationOpen());
        verify(newUserInitializer).initializeFor(user);
    }
}
