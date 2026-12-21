package ch.Elodin.RealmQuill.slices.auth.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.ForbiddenException;
import ch.Elodin.RealmQuill.core.usecase.security.TokenIssuer;
import ch.Elodin.RealmQuill.core.usecase.exception.TooManyRequestsException;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.entity.LoginOrigin;
import ch.Elodin.RealmQuill.slices.auth.entity.LoginOutcome;
import ch.Elodin.RealmQuill.slices.auth.entity.RoleEnum;
import ch.Elodin.RealmQuill.slices.auth.usecase.model.request.LoginRequestDTO;
import ch.Elodin.RealmQuill.slices.auth.usecase.model.request.RegisterRequestDTO;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.doThrow;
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
    private EmailConfirmationInteractor emailConfirmation;
    private LoginGuard loginGuard;
    private PasswordEncoder passwordEncoder;
    private AccountActivation accountActivation;

    @BeforeEach
    void setUp() {
        userGateway = mock(AppUserGateway.class);
        newUserInitializer = mock(NewUserInitializer.class);
        emailConfirmation = mock(EmailConfirmationInteractor.class);
        loginGuard = mock(LoginGuard.class);
        passwordEncoder = mock(PasswordEncoder.class);
        accountActivation = mock(AccountActivation.class);
        when(userGateway.save(any())).thenAnswer(invocation -> {
            final AppUser saved = invocation.getArgument(0);
            saved.setId(1L);
            return saved;
        });
        when(passwordEncoder.encode(anyString())).thenReturn("hash");
    }

    private AuthInteractor interactorWithCode(String serverCode) {
        return new AuthInteractor(userGateway, passwordEncoder, mock(TokenIssuer.class), List.of(newUserInitializer),
                new FixedCode(serverCode), emailConfirmation, loginGuard, accountActivation);
    }

    private AppUser storedUser(boolean emailVerified) {
        final AppUser user = AppUser.builder()
                .id(1L).username(USERNAME).email(EMAIL).password("hash")
                .role(RoleEnum.USER).emailVerified(emailVerified)
                .build();
        when(userGateway.findByUsername(USERNAME)).thenReturn(Optional.of(user));
        when(passwordEncoder.matches(PASSWORD, "hash")).thenReturn(true);
        return user;
    }

    private static LoginRequestDTO loginRequest() {
        final LoginRequestDTO request = new LoginRequestDTO();
        request.setUsernameOrEmail(USERNAME);
        request.setPassword(PASSWORD);
        return request;
    }

    @Test
    void newAccountNeedsConfirmationWhileMailsWork() {
        when(emailConfirmation.isRequired()).thenReturn(true);

        final AppUser user = interactorWithCode(CODE).register(request(CODE));

        assertFalse(user.isEmailVerified());
        verify(emailConfirmation).startFor(user);
        verify(accountActivation, never()).activated(anyLong());
    }

    @Test
    void newAccountIsConfirmedWithoutMailConfiguration() {
        when(emailConfirmation.isRequired()).thenReturn(false);

        final AppUser user = interactorWithCode(CODE).register(request(CODE));

        assertTrue(user.isEmailVerified());
        verify(emailConfirmation, never()).startFor(any());
        verify(accountActivation).activated(1L);
    }

    @Test
    void loginWithUnconfirmedAddressIsRefused() {
        when(emailConfirmation.isRequired()).thenReturn(true);
        storedUser(false);

        final ForbiddenException exception =
                assertThrows(ForbiddenException.class, () -> interactorWithCode(CODE).login(loginRequest(), LoginOrigin.UNKNOWN));

        assertEquals(AuthInteractor.EMAIL_NOT_CONFIRMED, exception.getMessage());
    }

    @Test
    void loginWithUnconfirmedAddressWorksWhenTheServerHasNoMail() {
        when(emailConfirmation.isRequired()).thenReturn(false);
        storedUser(false);

        assertTrue(interactorWithCode(CODE).login(loginRequest(), LoginOrigin.UNKNOWN).isPresent());
    }

    @Test
    void loginWithConfirmedAddressWorks() {
        when(emailConfirmation.isRequired()).thenReturn(true);
        storedUser(true);

        assertTrue(interactorWithCode(CODE).login(loginRequest(), LoginOrigin.UNKNOWN).isPresent());
        verify(loginGuard).record(USERNAME, 1L, LoginOutcome.SUCCESS, LoginOrigin.UNKNOWN);
    }

    @Test
    void aWrongPasswordIsLoggedUnderTheAccountName() {
        storedUser(true);
        final LoginRequestDTO wrong = loginRequest();
        wrong.setPassword("falsch");

        assertTrue(interactorWithCode(CODE).login(wrong, LoginOrigin.UNKNOWN).isEmpty());
        verify(loginGuard).requireNotLocked(USERNAME, LoginOrigin.UNKNOWN);
        verify(loginGuard).record(USERNAME, 1L, LoginOutcome.WRONG_CREDENTIALS, LoginOrigin.UNKNOWN);
    }

    @Test
    void aLockedNameGetsNoPasswordCheck() {
        storedUser(true);
        doThrow(new TooManyRequestsException("gesperrt")).when(loginGuard).requireNotLocked(USERNAME, LoginOrigin.UNKNOWN);

        assertThrows(TooManyRequestsException.class, () -> interactorWithCode(CODE).login(loginRequest(), LoginOrigin.UNKNOWN));
        verify(passwordEncoder, never()).matches(anyString(), anyString());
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
