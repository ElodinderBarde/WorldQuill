package ch.Elodin.RealmQuill.slices.auth.framework.mail;

import ch.Elodin.RealmQuill.slices.auth.usecase.AccountTokenValidity;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;

import java.time.Duration;

/**
 * Sender and links of the account mails (app.mail.*). The SMTP connection itself is spring.mail.*.
 * @param publicBaseUrl address of the frontend; the links of the mails start with it
 */
@ConfigurationProperties(prefix = "app.mail")
public record AccountMailProperties(
        @DefaultValue("") String from,
        @DefaultValue("RealmQuill") String fromName,
        @DefaultValue("") String supportAddress,
        @DefaultValue("http://localhost:5173") String publicBaseUrl,
        @DefaultValue("PT48H") Duration confirmationValidity,
        @DefaultValue("PT30M") Duration passwordResetValidity) implements AccountTokenValidity {

    private static final String SLASH = "/";

    @Override
    public Duration emailConfirmation() {
        return confirmationValidity;
    }

    @Override
    public Duration passwordReset() {
        return passwordResetValidity;
    }

    /** The token goes into the fragment (#): browsers never send it to a server, so no log contains it. */
    String linkTo(String frontendPath, String rawToken) {
        final String base = publicBaseUrl.endsWith(SLASH)
                ? publicBaseUrl.substring(0, publicBaseUrl.length() - 1)
                : publicBaseUrl;
        return base + frontendPath + "#token=" + rawToken;
    }
}
