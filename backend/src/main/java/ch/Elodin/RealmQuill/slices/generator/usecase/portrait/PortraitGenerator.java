package ch.Elodin.RealmQuill.slices.generator.usecase.portrait;

import ch.Elodin.RealmQuill.core.usecase.image.StoredImage;

/**
 * Port to a text-to-image AI. An adapter in generator/framework/ai connects one provider
 * (selected with app.portrait.provider, environment variable PORTRAIT_PROVIDER).
 * The use case knows only the prompt and the image; provider, model, key and costs stay in the adapter.
 */
public interface PortraitGenerator {

    /** False when no provider is configured; the client then hides or disables the function. */
    boolean isAvailable();

    /** Creates one image. Fails with PortraitUnavailableException when the provider cannot answer. */
    StoredImage generate(String prompt);
}
