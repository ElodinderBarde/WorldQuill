package ch.Elodin.RealmQuill.slices.support.framework.config;

import ch.Elodin.RealmQuill.slices.support.usecase.WelcomeMessageText;

import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.util.Optional;

/** Welcome message from the resource file support/welcome-message.txt; a missing or empty file turns it off. */
public class ResourceWelcomeMessageText implements WelcomeMessageText {

    static final String LOCATION = "support/welcome-message.txt";

    @Override
    public Optional<String> text() {
        final Resource resource = new ClassPathResource(LOCATION);
        if (!resource.exists()) {
            return Optional.empty();
        }
        try {
            return Optional.of(resource.getContentAsString(StandardCharsets.UTF_8).strip()).filter(text -> !text.isEmpty());
        } catch (IOException e) {
            throw new UncheckedIOException("Willkommensnachricht nicht lesbar: " + LOCATION, e);
        }
    }
}
