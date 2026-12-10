package ch.Elodin.RealmQuill.slices.auth.usecase.model.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Token from the link of the reset mail and the new password. Same password limits as at the registration. */
public record PasswordResetRequestDTO(
        @NotBlank(message = "Token fehlt") @Size(max = 100, message = "Token ist zu lang") String token,
        @NotBlank(message = "Password cannot be blank")
        @Size(min = 6, max = 100, message = "Password must be at least 6 characters long")
        String newPassword) {

    /** The generated record toString would write the token and the password into logs. */
    @Override
    public String toString() {
        return "PasswordResetRequestDTO[token=***, newPassword=***]";
    }
}
