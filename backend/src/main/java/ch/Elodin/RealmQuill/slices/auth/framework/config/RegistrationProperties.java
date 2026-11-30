package ch.Elodin.RealmQuill.slices.auth.framework.config;

import ch.Elodin.RealmQuill.slices.auth.usecase.RegistrationAccess;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

/**
 * Registration code (app.registration.code, environment variable REGISTRATION_CODE).
 * Default is empty = registration closed, so a server without configuration never accepts new accounts.
 */
@ConfigurationProperties(prefix = "app.registration")
public record RegistrationProperties(@DefaultValue("") String code) implements RegistrationAccess {

    private static final String HIDDEN = "***";

    @Override
    public boolean isOpen() {
        return !code.isBlank();
    }

    /** Constant-time comparison: the response time does not tell how many characters are correct. */
    @Override
    public boolean accepts(String registrationCode) {
        if (!isOpen() || registrationCode == null) {
            return false;
        }
        return MessageDigest.isEqual(
                code.getBytes(StandardCharsets.UTF_8),
                registrationCode.getBytes(StandardCharsets.UTF_8));
    }

    /** The generated record toString would write the code into logs. */
    @Override
    public String toString() {
        return "RegistrationProperties[code=" + HIDDEN + "]";
    }
}
