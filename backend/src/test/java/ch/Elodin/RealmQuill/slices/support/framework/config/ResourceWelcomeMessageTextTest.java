package ch.Elodin.RealmQuill.slices.support.framework.config;

import ch.Elodin.RealmQuill.slices.support.entity.SupportMessage;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertTrue;

class ResourceWelcomeMessageTextTest {

    @Test
    void shippedTextFitsIntoOneSupportMessage() {
        final String text = new ResourceWelcomeMessageText().text().orElseThrow();

        assertTrue(text.startsWith("Willkommen"));
        assertTrue(text.length() <= SupportMessage.MAX_TEXT_LENGTH);
    }
}
