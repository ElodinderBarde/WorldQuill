package ch.Elodin.RealmQuill.slices.auth.usecase;

import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Optional;
import java.util.function.Consumer;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class EmailConfirmationInteractorTest {

    private static final String EMAIL = "neu@example.com";
    private static final Duration CONFIRMATION_VALIDITY = Duration.ofHours(48);
    private static final Instant NOW = Instant.parse("2026-12-09T12:00:00Z");

    private record FixedValidity(Duration emailConfirmation, Duration passwordReset) implements AccountTokenValidity {
    }

    private AppUserGateway userGateway;
    private AccountMail accountMail;
    private AccountActivation accountActivation;
    private EmailConfirmationInteractor interactor;
    private AppUser user;

    @BeforeEach
    void setUp() {
        userGateway = mock(AppUserGateway.class);
        accountMail = mock(AccountMail.class);
        accountActivation = mock(AccountActivation.class);
        when(accountMail.isAvailable()).thenReturn(true);
        user = AppUser.builder().id(5L).username("neu").email(EMAIL).emailVerified(false).build();
        when(userGateway.findByEmail(EMAIL)).thenReturn(Optional.of(user));
        final AccountTokens tokens = new AccountTokens(new InMemoryAccountTokenGateway(),
                Clock.fixed(NOW, ZoneOffset.UTC));
        interactor = new EmailConfirmationInteractor(userGateway, tokens, accountMail,
                new FixedValidity(CONFIRMATION_VALIDITY, Duration.ofMinutes(30)), accountActivation);
    }

    @Test
    void linkOfTheMailConfirmsTheAddress() {
        interactor.startFor(user);
        final ArgumentCaptor<String> token = ArgumentCaptor.forClass(String.class);
        verify(accountMail).sendEmailConfirmation(eq(user), token.capture(), eq(CONFIRMATION_VALIDITY));
        when(userGateway.modify(eq(5L), any())).thenAnswer(invocation -> {
            final Consumer<AppUser> change = invocation.getArgument(1);
            change.accept(user);
            return user;
        });

        interactor.confirm(token.getValue());

        assertTrue(user.isEmailVerified());
        verify(accountActivation).activated(5L);
    }

    @Test
    void wrongLinkIsRefused() {
        assertThrows(IllegalArgumentException.class, () -> interactor.confirm("falsch"));
        verify(accountActivation, never()).activated(anyLong());
    }

    @Test
    void failedMailKeepsTheAccount() {
        doThrow(new MailDeliveryException("SMTP down", null))
                .when(accountMail).sendEmailConfirmation(any(), anyString(), any());

        interactor.startFor(user);

        verify(accountMail).sendEmailConfirmation(any(), anyString(), any());
    }

    @Test
    void confirmedAddressGetsNoNewMail() {
        user.setEmailVerified(true);

        interactor.resend(EMAIL);

        verify(accountMail, never()).sendEmailConfirmation(any(), anyString(), any());
    }

    @Test
    void resendWithinTheIntervalSendsOnlyOneMail() {
        interactor.resend(EMAIL);
        interactor.resend(EMAIL);

        verify(accountMail).sendEmailConfirmation(any(), anyString(), any());
    }
}
