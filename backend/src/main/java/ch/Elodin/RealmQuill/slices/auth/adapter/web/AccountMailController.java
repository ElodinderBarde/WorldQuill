package ch.Elodin.RealmQuill.slices.auth.adapter.web;

import ch.Elodin.RealmQuill.slices.auth.usecase.EmailConfirmationInteractor;
import ch.Elodin.RealmQuill.slices.auth.usecase.PasswordResetInteractor;
import ch.Elodin.RealmQuill.slices.auth.usecase.model.request.AccountTokenRequestDTO;
import ch.Elodin.RealmQuill.slices.auth.usecase.model.request.MailAddressRequestDTO;
import ch.Elodin.RealmQuill.slices.auth.usecase.model.request.PasswordResetRequestDTO;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * E-mail confirmation and password reset (public, below /api/auth).
 * The request endpoints always answer 202, so they do not tell whether an address has an account.
 * An unknown or expired token gives 400 (GlobalExceptionHandler, IllegalArgumentException).
 */
@RestController
@RequestMapping("/api/auth")
public class AccountMailController {

    private final EmailConfirmationInteractor emailConfirmation;
    private final PasswordResetInteractor passwordReset;

    public AccountMailController(EmailConfirmationInteractor emailConfirmation,
                                 PasswordResetInteractor passwordReset) {
        this.emailConfirmation = emailConfirmation;
        this.passwordReset = passwordReset;
    }

    @PostMapping("/email-confirmation")
    public ResponseEntity<Void> confirmEmail(@Valid @RequestBody AccountTokenRequestDTO request) {
        emailConfirmation.confirm(request.token());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/email-confirmation/resend")
    public ResponseEntity<Void> resendConfirmation(@Valid @RequestBody MailAddressRequestDTO request) {
        emailConfirmation.resend(request.email());
        return ResponseEntity.accepted().build();
    }

    @PostMapping("/password-reset/request")
    public ResponseEntity<Void> requestPasswordReset(@Valid @RequestBody MailAddressRequestDTO request) {
        passwordReset.request(request.email());
        return ResponseEntity.accepted().build();
    }

    @PostMapping("/password-reset")
    public ResponseEntity<Void> resetPassword(@Valid @RequestBody PasswordResetRequestDTO request) {
        passwordReset.confirm(request.token(), request.newPassword());
        return ResponseEntity.noContent().build();
    }
}
