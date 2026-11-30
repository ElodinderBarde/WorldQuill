package ch.Elodin.RealmQuill.slices.auth.framework.config;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class RegistrationPropertiesTest {

    private static final String CODE = "Test-Code!";

    @Test
    void emptyCodeClosesTheRegistration() {
        final RegistrationProperties properties = new RegistrationProperties("");

        assertFalse(properties.isOpen());
        assertFalse(properties.accepts(""));
    }

    @Test
    void blankCodeClosesTheRegistration() {
        final RegistrationProperties properties = new RegistrationProperties("   ");

        assertFalse(properties.isOpen());
        assertFalse(properties.accepts("   "));
    }

    @Test
    void acceptsOnlyTheExactCode() {
        final RegistrationProperties properties = new RegistrationProperties(CODE);

        assertTrue(properties.isOpen());
        assertTrue(properties.accepts(CODE));
        assertFalse(properties.accepts("test-code!"));
        assertFalse(properties.accepts(CODE + " "));
        assertFalse(properties.accepts(""));
        assertFalse(properties.accepts(null));
    }

    @Test
    void toStringDoesNotShowTheCode() {
        assertFalse(new RegistrationProperties(CODE).toString().contains(CODE));
    }
}
