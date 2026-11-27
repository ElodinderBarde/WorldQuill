package ch.Elodin.RealmQuill.core.framework.config;

import ch.Elodin.RealmQuill.core.usecase.security.AuthenticationMode;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;

/**
 * Switch for the login (app.security.enabled, environment variable AUTH_ENABLED).
 * Default is on, so a server without configuration is never open.
 */
@ConfigurationProperties(prefix = "app.security")
public record SecurityProperties(@DefaultValue("true") boolean enabled) implements AuthenticationMode {

    @Override
    public boolean isEnforced() {
        return enabled;
    }
}
