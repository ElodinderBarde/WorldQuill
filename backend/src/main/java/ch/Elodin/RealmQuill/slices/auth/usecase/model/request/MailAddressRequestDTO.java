package ch.Elodin.RealmQuill.slices.auth.usecase.model.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Address for a new confirmation mail or a password reset mail.
 * Limit 100 like the column: older accounts may have addresses longer than the 50 of the registration.
 */
public record MailAddressRequestDTO(
        @NotBlank(message = "Email cannot be blank")
        @Email(message = "Email must be valid")
        @Size(max = 100, message = "Email must be at most 100 characters")
        String email) {
}
