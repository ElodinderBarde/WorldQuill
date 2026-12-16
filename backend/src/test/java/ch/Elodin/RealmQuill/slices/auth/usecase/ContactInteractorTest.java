package ch.Elodin.RealmQuill.slices.auth.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.TooManyRequestsException;
import ch.Elodin.RealmQuill.slices.auth.usecase.ContactInteractor.ContactRequest;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.concurrent.atomic.AtomicReference;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class ContactInteractorTest {

    private static final ContactRequest VALID = new ContactRequest(" Mira ", "mira@example.org", "Ich leite eine Runde.", "");

    private final OperatorMail mail = mock(OperatorMail.class);
    private final AtomicReference<Instant> now = new AtomicReference<>(Instant.parse("2026-12-16T10:00:00Z"));
    private ContactInteractor interactor;

    @BeforeEach
    void setUp() {
        when(mail.isAvailable()).thenReturn(true);
        final Clock clock = new Clock() {
            @Override
            public ZoneId getZone() {
                return ZoneOffset.UTC;
            }

            @Override
            public Clock withZone(ZoneId zone) {
                return this;
            }

            @Override
            public Instant instant() {
                return now.get();
            }
        };
        interactor = new ContactInteractor(mail, clock);
    }

    @Test
    void aValidRequestGoesToTheOperator_theAnswerGoesToTheVisitor() {
        interactor.requestRegistrationCode(VALID, "1.2.3.4");
        verify(mail).sendRegistrationRequest("Mira", "mira@example.org", "Ich leite eine Runde.");
    }

    @Test
    void aBotFillsTheHiddenField_nothingGoesOut() {
        interactor.requestRegistrationCode(new ContactRequest("Bot", "bot@example.org", "", "http://spam"), "1.2.3.4");
        verify(mail, never()).sendRegistrationRequest(anyString(), anyString(), anyString());
    }

    @Test
    void invalidFieldsAreRefused() {
        assertThrows(IllegalArgumentException.class, () -> interactor.requestRegistrationCode(new ContactRequest("", "a@b.ch", "", null), "x"));
        assertThrows(IllegalArgumentException.class, () -> interactor.requestRegistrationCode(new ContactRequest("A", "kein-mail", "", null), "x"));
        assertThrows(IllegalArgumentException.class,
                () -> interactor.requestRegistrationCode(new ContactRequest("A", "a@b.ch", "x".repeat(2001), null), "x"));
    }

    @Test
    void threeRequestsPerHourAndOrigin() {
        interactor.requestRegistrationCode(VALID, "1.2.3.4");
        interactor.requestRegistrationCode(VALID, "1.2.3.4");
        interactor.requestRegistrationCode(VALID, "1.2.3.4");
        assertThrows(TooManyRequestsException.class, () -> interactor.requestRegistrationCode(VALID, "1.2.3.4"));
        interactor.requestRegistrationCode(VALID, "5.6.7.8");

        now.set(now.get().plusSeconds(3601));
        interactor.requestRegistrationCode(VALID, "1.2.3.4");
        verify(mail, times(5)).sendRegistrationRequest(anyString(), anyString(), anyString());
    }

    @Test
    void withoutMailTheFormSaysSo() {
        when(mail.isAvailable()).thenReturn(false);
        assertThrows(MailDeliveryException.class, () -> interactor.requestRegistrationCode(VALID, "1.2.3.4"));
    }
}
