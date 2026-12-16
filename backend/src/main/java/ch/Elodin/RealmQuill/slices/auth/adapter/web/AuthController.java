package ch.Elodin.RealmQuill.slices.auth.adapter.web;

import ch.Elodin.RealmQuill.slices.auth.entity.LoginOrigin;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpHeaders;
import ch.Elodin.RealmQuill.core.usecase.security.AuthenticationMode;
import ch.Elodin.RealmQuill.slices.auth.adapter.mapper.RegisterResponseMapper;
import ch.Elodin.RealmQuill.slices.auth.usecase.AuthInteractor;
import ch.Elodin.RealmQuill.slices.auth.usecase.PasswordResetInteractor;
import ch.Elodin.RealmQuill.slices.auth.usecase.model.request.LoginRequestDTO;
import ch.Elodin.RealmQuill.slices.auth.usecase.model.request.RegisterRequestDTO;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private static final String ERROR_KEY = "error";

    private final AuthInteractor authInteractor;
    private final RegisterResponseMapper registerResponseMapper;
    private final AuthenticationMode authenticationMode;
    private final PasswordResetInteractor passwordReset;

    public AuthController(AuthInteractor authInteractor, RegisterResponseMapper registerResponseMapper,
                          AuthenticationMode authenticationMode, PasswordResetInteractor passwordReset) {
        this.authInteractor = authInteractor;
        this.registerResponseMapper = registerResponseMapper;
        this.authenticationMode = authenticationMode;
        this.passwordReset = passwordReset;
    }

    /** The frontend asks this before it shows the login, so the switches exist only in the backend. */
    @GetMapping("/config")
    public Map<String, Boolean> config() {
        return Map.of(
                "enabled", authenticationMode.isEnforced(),
                "registrationOpen", authInteractor.isRegistrationOpen(),
                "passwordResetAvailable", passwordReset.isAvailable());
    }

    /**
     * Other errors go to GlobalExceptionHandler: 403 for an address that is not confirmed yet,
     * 500 without details for unexpected errors (the former catch here sent the exception text to the client).
     */
    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequestDTO request, HttpServletRequest http) {
        // getRemoteAddr: with server.forward-headers-strategy=native the client address behind nginx and the tunnel.
        return authInteractor.login(request, new LoginOrigin(http.getRemoteAddr(), http.getHeader(HttpHeaders.USER_AGENT)))
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of(ERROR_KEY, "Ungültige Anmeldedaten")));
    }

    /**
     * Errors go to GlobalExceptionHandler: its body has the field "message" that the frontend shows
     * (403 for a missing or wrong registration code, 400 for a taken name or email).
     */
    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequestDTO request) {
        return ResponseEntity.ok(registerResponseMapper.toResponse(authInteractor.register(request)));
    }

    @GetMapping("/check-username/{username}")
    public ResponseEntity<Map<String, Object>> checkUsername(@PathVariable String username) {
        final boolean available = authInteractor.isUsernameAvailable(username);
        return ResponseEntity.ok(availability(available, "Username ist verfügbar", "Username bereits vergeben"));
    }

    @GetMapping("/check-email/{email}")
    public ResponseEntity<Map<String, Object>> checkEmail(@PathVariable String email) {
        final boolean available = authInteractor.isEmailAvailable(email);
        return ResponseEntity.ok(availability(available, "Email ist verfügbar", "Email bereits registriert"));
    }

    @GetMapping("/test")
    public ResponseEntity<Map<String, String>> test() {
        final Map<String, String> response = new HashMap<>();
        response.put("status", "AuthController erreichbar");
        return ResponseEntity.ok(response);
    }

    @GetMapping("/debug")
    public String debug() {
        return " AuthController is working!";
    }

    private Map<String, Object> availability(boolean available, String availableText, String takenText) {
        final Map<String, Object> response = new HashMap<>();
        response.put("available", available);
        response.put("message", available ? availableText : takenText);
        return response;
    }
}
