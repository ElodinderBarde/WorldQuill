package ch.Elodin.RealmQuill.slices.auth.adapter.web;

import ch.Elodin.RealmQuill.slices.auth.entity.LoginOrigin;
import ch.Elodin.RealmQuill.slices.auth.usecase.AuthInteractor;
import ch.Elodin.RealmQuill.slices.auth.usecase.ContactInteractor;
import ch.Elodin.RealmQuill.slices.auth.usecase.ContactInteractor.ContactRequest;
import ch.Elodin.RealmQuill.slices.auth.usecase.MailDeliveryException;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

/**
 * Functions of the landing page without login (/api/auth is public): demo login into the read-only account
 * (app.demo.username) and the contact form "Registrierungscode anfragen".
 */
@RestController
@RequestMapping("/api/auth")
public class LandingController {

    private static final String MESSAGE_KEY = "message";

    private final AuthInteractor auth;
    private final ContactInteractor contact;
    private final String demoUsername;

    public LandingController(AuthInteractor auth, ContactInteractor contact, @Value("${app.demo.username:}") String demoUsername) {
        this.auth = auth;
        this.contact = contact;
        this.demoUsername = demoUsername;
    }

    /** Which functions of the landing page this server offers. */
    @GetMapping("/landing")
    public Map<String, Boolean> landing() {
        return Map.of("demoAvailable", auth.isDemoAvailable(demoUsername), "contactAvailable", contact.isAvailable());
    }

    /** Token of the demo account (like /login); 404 without demo account. */
    @PostMapping("/demo")
    public ResponseEntity<?> demo(HttpServletRequest http) {
        return auth.demoLogin(demoUsername, new LoginOrigin(http.getRemoteAddr(), http.getHeader(HttpHeaders.USER_AGENT)))
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of(MESSAGE_KEY, "Kein Demo-Konto eingerichtet.")));
    }

    /** Body { name, email, message, website }. 503 when the server sends no mail. */
    @PostMapping("/contact")
    public ResponseEntity<Map<String, String>> contact(@RequestBody ContactRequest request, HttpServletRequest http) {
        try {
            contact.requestRegistrationCode(request, http.getRemoteAddr());
            return ResponseEntity.ok(Map.of(MESSAGE_KEY, "Danke! Deine Anfrage ist unterwegs."));
        } catch (MailDeliveryException e) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of(MESSAGE_KEY, e.getMessage()));
        }
    }
}
