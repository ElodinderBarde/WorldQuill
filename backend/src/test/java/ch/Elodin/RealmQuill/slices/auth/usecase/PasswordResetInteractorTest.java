package ch.Elodin.RealmQuill.slices.auth.usecase;

import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Optional;
import java.util.function.Consumer;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class PasswordResetInteractorTest {

    private static final String EMAIL = "tester@example.com";
    private static final Duration RESET_VALIDITY = Duration.ofMinutes(30);
    private static final Instant NOW = Instant.parse("2026-12-09T12:00:00Z");

    private record FixedValidity(Duration emailConfirmation, Duration passwordReset) implements AccountTokenValidity {
    }

    private AppUserGateway userGateway;
    private AccountMail accountMail;
    private PasswordEncoder passwordEncoder;
    private PasswordResetInteractor interactor;
    private AppUser user;

    @BeforeEach
    void setUp() {
        userGateway = mock(AppUserGateway.class);
        accountMail = mock(AccountMail.class);
        passwordEncoder = mock(PasswordEncoder.class);
        when(accountMail.isAvailable()).thenReturn(true);
        user = AppUser.builder().id(3L).username("tester").email(EMAIL).password("alt").emailVerified(true).build();
        when(userGateway.findByEmail(EMAIL)).thenReturn(Optional.of(user));
        final AccountTokens tokens = new AccountTokens(new InMemoryAccountTokenGateway(),
                Clock.fixed(NOW, ZoneOffset.UTC));
        interactor = new PasswordResetInteractor(userGateway, tokens, accountMail,
                new FixedValidity(Duration.ofHours(48), RESET_VALIDITY), passwordEncoder);
    }

    private String requestAndCaptureToken() {
        interactor.request(EMAIL);
        final ArgumentCaptor<String> token = ArgumentCaptor.forClass(String.class);
        verify(accountMail).sendPasswordReset(eq(user), token.capture(), eq(RESET_VALIDITY));
        return token.getValue();
    }

    @Test
    void linkOfTheMailSetsTheNewPassword() {
        final String rawToken = requestAndCaptureToken();
        when(passwordEncoder.encode("neu12345")).thenReturn("neuer-hash");
        when(userGateway.modify(eq(3L), any())).thenAnswer(invocation -> {
            final Consumer<AppUser> change = invocation.getArgument(1);
            change.accept(user);
            return user;
        });

        interactor.confirm(rawToken, "neu12345");

        assertEquals("neuer-hash", user.getPassword());
        assertThrows(IllegalArgumentException.class, () -> interactor.confirm(rawToken, "nochmal123"));
    }

    @Test
    void unknownAddressSendsNothingAndGivesNoError() {
        when(userGateway.findByEmail("fremd@example.com")).thenReturn(Optional.empty());

        interactor.request("fremd@example.com");

        verify(accountMail, never()).sendPasswordReset(any(), anyString(), any());
    }

    @Test
    void unconfirmedAddressGetsNoResetMail() {
        user.setEmailVerified(false);

        interactor.request(EMAIL);

        verify(accountMail, never()).sendPasswordReset(any(), anyString(), any());
    }

    @Test
    void secondRequestWithinTheIntervalSendsNoSecondMail() {
        requestAndCaptureToken();

        interactor.request(EMAIL);

        verify(accountMail).sendPasswordReset(any(), anyString(), any());
    }

    @Test
    void failedMailGivesNoErrorToTheCaller() {
        doThrow(new MailDeliveryException("SMTP down", null))
                .when(accountMail).sendPasswordReset(any(), anyString(), any());

        interactor.request(EMAIL);

        verify(accountMail).sendPasswordReset(any(), anyString(), any());
    }

    @Test
    void withoutMailConfigurationNothingHappens() {
        when(accountMail.isAvailable()).thenReturn(false);

        interactor.request(EMAIL);

        assertFalse(interactor.isAvailable());
        verify(userGateway, never()).findByEmail(anyString());
    }
}
