package ch.Elodin.RealmQuill.core.usecase.exception;

/** The current state of the data refuses the change, e.g. other entries still use the entry (HTTP 409). */
public class ConflictException extends RuntimeException {

    public ConflictException(String message) {
        super(message);
    }
}
