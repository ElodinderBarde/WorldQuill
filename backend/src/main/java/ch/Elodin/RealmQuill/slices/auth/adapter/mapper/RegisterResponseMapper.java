package ch.Elodin.RealmQuill.slices.auth.adapter.mapper;

import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.usecase.model.response.RegisterResponseDTO;

import org.springframework.stereotype.Component;

@Component
public class RegisterResponseMapper {

    public RegisterResponseDTO toResponse(AppUser savedUser) {
        // Existing contract: the field "email" carries the welcome text, not the address.
        return RegisterResponseDTO.builder()
                .id(savedUser.getId())
                .username(savedUser.getUsername())
                .role(savedUser.getRole())
                .email("Registrierung erfolgreich! Willkommen " + savedUser.getUsername() + "!")
                .emailConfirmationRequired(!savedUser.isEmailVerified())
                .build();
    }
}
