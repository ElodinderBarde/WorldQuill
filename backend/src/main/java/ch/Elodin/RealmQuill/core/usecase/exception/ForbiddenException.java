package ch.Elodin.RealmQuill.core.usecase.exception;

/** The request is understood, but the rule of the use case does not allow it (HTTP 403). */
public class ForbiddenException extends RuntimeException {

    public ForbiddenException(String message) {
        super(message);
    }
}
