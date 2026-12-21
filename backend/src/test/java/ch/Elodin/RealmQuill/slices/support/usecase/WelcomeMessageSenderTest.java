package ch.Elodin.RealmQuill.slices.support.usecase;

import ch.Elodin.RealmQuill.slices.support.entity.SupportMessage;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

class WelcomeMessageSenderTest {

    private static final Instant NOW = Instant.parse("2026-12-21T10:00:00Z");
    private static final Clock CLOCK = Clock.fixed(NOW, ZoneOffset.UTC);

    private SupportGateway gateway;

    @BeforeEach
    void setUp() {
        gateway = mock(SupportGateway.class);
    }

    @Test
    void newAccountGetsTheWelcomeFromTheOperator() {
        new WelcomeMessageSender(gateway, () -> Optional.of(" Willkommen! "), CLOCK).accountActivated(9L);

        final ArgumentCaptor<SupportMessage> saved = ArgumentCaptor.forClass(SupportMessage.class);
        verify(gateway).save(saved.capture());
        final SupportMessage message = saved.getValue();
        assertEquals(9L, message.getUserId());
        assertTrue(message.isFromAdmin());
        assertNull(message.getAuthor());
        assertEquals("Willkommen!", message.getText());
        assertEquals(NOW, message.getCreatedAt());
        assertNull(message.getReadAt());
    }

    @Test
    void withoutTextNoMessage() {
        new WelcomeMessageSender(gateway, Optional::empty, CLOCK).accountActivated(9L);

        verify(gateway, never()).save(any());
    }
}
