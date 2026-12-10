package ch.Elodin.RealmQuill.slices.auth.usecase.model.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Token from the link of the confirmation mail. */
public record AccountTokenRequestDTO(
        @NotBlank(message = "Token fehlt") @Size(max = 100, message = "Token ist zu lang") String token) {

    /** The generated record toString would write the token into logs. */
    @Override
    public String toString() {
        return "AccountTokenRequestDTO[token=***]";
    }
}
