package ch.Elodin.RealmQuill.slices.generator.usecase.portrait;

/** The image AI is not configured or does not answer. The web layer answers with 503. */
public class PortraitUnavailableException extends RuntimeException {

    public PortraitUnavailableException(String message) {
        super(message);
    }

    public PortraitUnavailableException(String message, Throwable cause) {
        super(message, cause);
    }
}
