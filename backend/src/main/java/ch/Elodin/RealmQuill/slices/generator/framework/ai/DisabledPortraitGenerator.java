package ch.Elodin.RealmQuill.slices.generator.framework.ai;

import ch.Elodin.RealmQuill.core.usecase.image.StoredImage;
import ch.Elodin.RealmQuill.slices.generator.usecase.portrait.PortraitGenerator;
import ch.Elodin.RealmQuill.slices.generator.usecase.portrait.PortraitUnavailableException;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

/**
 * Default adapter: no image AI. A real adapter (for example OpenAI or a local Stable Diffusion)
 * implements PortraitGenerator with its own value of app.portrait.provider.
 */
@Component
@ConditionalOnProperty(name = "app.portrait.provider", havingValue = "none", matchIfMissing = true)
public class DisabledPortraitGenerator implements PortraitGenerator {

    @Override
    public boolean isAvailable() {
        return false;
    }

    @Override
    public StoredImage generate(String prompt) {
        throw new PortraitUnavailableException("Kein Bildgenerator konfiguriert (PORTRAIT_PROVIDER).");
    }
}
