package ch.Elodin.RealmQuill.slices.generator.usecase.portrait;

import ch.Elodin.RealmQuill.core.usecase.image.StoredImage;

import org.springframework.stereotype.Service;

/** Creates a portrait for a prompt. The image is not saved; the client shows it as preview. */
@Service
public class PortraitInteractor {

    // Providers limit the prompt length; 1000 characters fit all common ones.
    private static final int MAX_PROMPT_LENGTH = 1000;

    private final PortraitGenerator portraitGenerator;

    public PortraitInteractor(PortraitGenerator portraitGenerator) {
        this.portraitGenerator = portraitGenerator;
    }

    public boolean isAvailable() {
        return portraitGenerator.isAvailable();
    }

    public StoredImage generate(String prompt) {
        if (prompt == null || prompt.isBlank()) {
            throw new IllegalArgumentException("Der Prompt ist leer.");
        }
        if (prompt.length() > MAX_PROMPT_LENGTH) {
            throw new IllegalArgumentException("Der Prompt ist länger als " + MAX_PROMPT_LENGTH + " Zeichen.");
        }
        if (!portraitGenerator.isAvailable()) {
            throw new PortraitUnavailableException("Kein Bildgenerator konfiguriert (PORTRAIT_PROVIDER).");
        }
        return portraitGenerator.generate(prompt);
    }
}
