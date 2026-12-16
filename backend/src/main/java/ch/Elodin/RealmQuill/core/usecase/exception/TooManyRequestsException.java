package ch.Elodin.RealmQuill.core.usecase.exception;

/** Too many attempts in a short time, e.g. failed logins (HTTP 429). */
public class TooManyRequestsException extends RuntimeException {

    public TooManyRequestsException(String message) {
        super(message);
    }
}
