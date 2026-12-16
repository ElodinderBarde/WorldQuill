package ch.Elodin.RealmQuill.core.adapter.web;

import ch.Elodin.RealmQuill.core.usecase.exception.ConflictException;
import ch.Elodin.RealmQuill.core.usecase.exception.TooManyRequestsException;
import ch.Elodin.RealmQuill.core.usecase.exception.ForbiddenException;
import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.core.usecase.exception.VersionConflictException;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.util.unit.DataSize;
import org.springframework.validation.FieldError;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.context.request.async.AsyncRequestTimeoutException;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

import java.util.HashMap;
import java.util.Map;

@ControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger LOG = LoggerFactory.getLogger(GlobalExceptionHandler.class);
    private static final String VERSION_CONFLICT = "VERSION_CONFLICT";

    // Tomcat does not report the limit in the exception, so the message takes it from the configuration.
    private final DataSize maxFileSize;

    public GlobalExceptionHandler(@Value("${spring.servlet.multipart.max-file-size}") DataSize maxFileSize) {
        this.maxFileSize = maxFileSize;
    }

    @ExceptionHandler(NotFoundException.class)
    public ResponseEntity<ErrorResponseDTO> handleNotFound(NotFoundException ex, WebRequest request) {
        return error(HttpStatus.NOT_FOUND, "NOT_FOUND", ex.getMessage(), request);
    }

    @ExceptionHandler(ForbiddenException.class)
    public ResponseEntity<ErrorResponseDTO> handleForbidden(ForbiddenException ex, WebRequest request) {
        return error(HttpStatus.FORBIDDEN, "FORBIDDEN", ex.getMessage(), request);
    }

    @ExceptionHandler(TooManyRequestsException.class)
    public ResponseEntity<ErrorResponseDTO> handleTooManyRequests(TooManyRequestsException ex, WebRequest request) {
        return error(HttpStatus.TOO_MANY_REQUESTS, "TOO_MANY_REQUESTS", ex.getMessage(), request);
    }

    /** A use case refuses the change with a message for the user, e.g. a shop type that shops still use. */
    @ExceptionHandler(ConflictException.class)
    public ResponseEntity<ErrorResponseDTO> handleUseCaseConflict(ConflictException ex, WebRequest request) {
        return error(HttpStatus.CONFLICT, "CONFLICT", ex.getMessage(), request);
    }

    /** A foreign key or a unique key refuses the change, e.g. a list entry that an NPC still uses. */
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ErrorResponseDTO> handleConflict(DataIntegrityViolationException ex, WebRequest request) {
        LOG.info("Database refused the change: {}", ex.getMostSpecificCause().getMessage());
        return error(HttpStatus.CONFLICT, "CONFLICT",
                "Die Datenbank lehnt die Änderung ab: Der Eintrag wird noch verwendet oder existiert schon.", request);
    }

    /** The client sent an old version (If-Match); the Android app shows the conflict and reloads. */
    @ExceptionHandler(VersionConflictException.class)
    public ResponseEntity<ErrorResponseDTO> handleVersionConflict(VersionConflictException ex, WebRequest request) {
        return error(HttpStatus.CONFLICT, VERSION_CONFLICT, ex.getMessage(), request);
    }

    /** Two requests changed the same entity at the same time; Hibernate refuses the second one (@Version). */
    @ExceptionHandler(ObjectOptimisticLockingFailureException.class)
    public ResponseEntity<ErrorResponseDTO> handleConcurrentChange(ObjectOptimisticLockingFailureException ex,
                                                                   WebRequest request) {
        return error(HttpStatus.CONFLICT, VERSION_CONFLICT,
                "Der Eintrag wurde gleichzeitig an anderer Stelle geändert. Bitte neu laden.", request);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ErrorResponseDTO> handleIllegalArgument(IllegalArgumentException ex, WebRequest request) {
        return error(HttpStatus.BAD_REQUEST, "INVALID_INPUT", ex.getMessage(), request);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponseDTO> handleValidationErrors(
            MethodArgumentNotValidException ex, WebRequest request) {

        final Map<String, String> errors = new HashMap<>();
        ex.getBindingResult().getAllErrors().forEach(error ->
                errors.put(((FieldError) error).getField(), error.getDefaultMessage()));

        final StringBuilder message = new StringBuilder("Validierungsfehler: ");
        errors.forEach((field, error) -> message.append(field).append(" - ").append(error).append("; "));

        return error(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", message.toString(), request);
    }

    /** Client errors that Spring raises before the controller runs; without this they became 500. */
    @ExceptionHandler({
            MissingServletRequestParameterException.class,
            MethodArgumentTypeMismatchException.class,
            HttpMessageNotReadableException.class})
    public ResponseEntity<ErrorResponseDTO> handleBadRequest(Exception ex, WebRequest request) {
        return error(HttpStatus.BAD_REQUEST, "INVALID_INPUT", "Ungueltige Anfrage: " + ex.getMessage(), request);
    }

    @ExceptionHandler(NoResourceFoundException.class)
    public ResponseEntity<ErrorResponseDTO> handleUnknownPath(NoResourceFoundException ex, WebRequest request) {
        return error(HttpStatus.NOT_FOUND, "NOT_FOUND", "Unbekannter Pfad", request);
    }

    @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
    public ResponseEntity<ErrorResponseDTO> handleWrongMethod(HttpRequestMethodNotSupportedException ex,
                                                              WebRequest request) {
        return error(HttpStatus.METHOD_NOT_ALLOWED, "METHOD_NOT_ALLOWED", ex.getMessage(), request);
    }

    @ExceptionHandler(AuthenticationException.class)
    public ResponseEntity<ErrorResponseDTO> handleNotLoggedIn(AuthenticationException ex, WebRequest request) {
        return error(HttpStatus.UNAUTHORIZED, "UNAUTHORIZED", "Anmeldung erforderlich", request);
    }

    // Without this handler the general handler answers 500, and the user does not learn that the file is too large.
    /**
     * A push connection (chat, Server-Sent Events) ends by timeout or at a restart of the backend: no error, the
     * client connects again. No body, because the response is already an event stream (no JSON converter for it).
     */
    @ExceptionHandler(AsyncRequestTimeoutException.class)
    @ResponseStatus(HttpStatus.SERVICE_UNAVAILABLE)
    public void handleAsyncTimeout() {
        // Intentionally empty: the status is enough, and the log stays free of stack traces.
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<ErrorResponseDTO> handleTooLargeUpload(MaxUploadSizeExceededException ex, WebRequest request) {
        return error(HttpStatus.PAYLOAD_TOO_LARGE, "PAYLOAD_TOO_LARGE",
                "Die Datei ist zu gross. Der Server nimmt höchstens " + maxFileSize.toMegabytes() + " MB an.", request);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponseDTO> handleGeneralException(Exception ex, WebRequest request) {
        // Details only in the log, never in the response.
        LOG.error("Unhandled exception: {}", ex.getMessage(), ex);
        return error(HttpStatus.INTERNAL_SERVER_ERROR, "INTERNAL_SERVER_ERROR",
                "Ein unerwarteter Fehler ist aufgetreten. Bitte versuchen Sie es später erneut.", request);
    }

    private ResponseEntity<ErrorResponseDTO> error(HttpStatus status, String code, String message, WebRequest request) {
        final ErrorResponseDTO body = new ErrorResponseDTO(code, message, status.value(), extractPath(request));
        return new ResponseEntity<>(body, status);
    }

    private String extractPath(WebRequest request) {
        return request.getDescription(false).replace("uri=", "");
    }
}
