package ch.Elodin.RealmQuill.slices.foundry.adapter.web;

import ch.Elodin.RealmQuill.slices.foundry.usecase.FoundryAccessDeniedException;
import ch.Elodin.RealmQuill.slices.foundry.usecase.FoundryCommandException;
import ch.Elodin.RealmQuill.slices.foundry.usecase.FoundryOfflineException;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.util.Map;
import java.util.concurrent.CompletionException;
import java.util.concurrent.TimeoutException;

/** Error answers of both Foundry controllers: { message } with a status the frontend and the module can show. */
final class FoundryErrors {

    static final String TIMEOUT_MESSAGE = "Foundry antwortet nicht.";

    private FoundryErrors() {
    }

    static ResponseEntity<Object> toResponse(Throwable error) {
        final Throwable cause = error instanceof CompletionException && error.getCause() != null ? error.getCause() : error;
        final HttpStatus status;
        String message = cause.getMessage();
        if (cause instanceof FoundryAccessDeniedException) {
            status = HttpStatus.FORBIDDEN;
        } else if (cause instanceof FoundryOfflineException) {
            status = HttpStatus.CONFLICT;
        } else if (cause instanceof FoundryCommandException) {
            status = HttpStatus.UNPROCESSABLE_ENTITY;
        } else if (cause instanceof TimeoutException) {
            status = HttpStatus.GATEWAY_TIMEOUT;
            message = TIMEOUT_MESSAGE;
        } else {
            status = HttpStatus.INTERNAL_SERVER_ERROR;
        }
        return ResponseEntity.status(status).body(Map.of("message", message == null ? status.getReasonPhrase() : message));
    }
}
