package ch.Elodin.RealmQuill.slices.auth.usecase.model.response;

import ch.Elodin.RealmQuill.slices.auth.entity.RoleEnum;

import lombok.Builder;
import lombok.Getter;
import lombok.ToString;

@Getter
@ToString
@Builder
public class RegisterResponseDTO {

    private Long id;
    private String username;
    private String email;
    private String password;
    private RoleEnum role;
    // True: the login works only after the link of the confirmation mail.
    private boolean emailConfirmationRequired;

}