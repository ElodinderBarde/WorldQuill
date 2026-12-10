package ch.Elodin.RealmQuill.slices.auth.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.ForbiddenException;
import ch.Elodin.RealmQuill.core.usecase.security.TokenIssuer;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.entity.RoleEnum;
import ch.Elodin.RealmQuill.slices.auth.usecase.model.request.LoginRequestDTO;
import ch.Elodin.RealmQuill.slices.auth.usecase.model.request.RegisterRequestDTO;
import ch.Elodin.RealmQuill.slices.auth.usecase.model.response.LoginResponseDTO;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

/** Login with JWT, registration and availability checks (/api/auth). */
@Service
@Transactional
public class AuthInteractor {

    // Kept equal to jwt.expiration; the frontend reads this value from the login response.
    private static final long TOKEN_LIFETIME_MS = 86_400_000L;
    private static final String EMAIL_MARKER = "@";

    static final String REGISTRATION_CLOSED = "Die Registrierung ist geschlossen.";
    static final String REGISTRATION_CODE_INVALID = "Der Registrierungscode ist ungültig.";
    static final String EMAIL_NOT_CONFIRMED =
            "Bitte bestätige zuerst deine E-Mail-Adresse. Den Link findest du in der Mail nach der Registrierung.";

    private final AppUserGateway userGateway;
    private final PasswordEncoder passwordEncoder;
    private final TokenIssuer tokenIssuer;
    private final List<NewUserInitializer> newUserInitializers;
    private final RegistrationAccess registrationAccess;
    private final EmailConfirmationInteractor emailConfirmation;

    public AuthInteractor(AppUserGateway userGateway, PasswordEncoder passwordEncoder, TokenIssuer tokenIssuer,
                          List<NewUserInitializer> newUserInitializers, RegistrationAccess registrationAccess,
                          EmailConfirmationInteractor emailConfirmation) {
        this.userGateway = userGateway;
        this.passwordEncoder = passwordEncoder;
        this.tokenIssuer = tokenIssuer;
        this.newUserInitializers = List.copyOf(newUserInitializers);
        this.registrationAccess = registrationAccess;
        this.emailConfirmation = emailConfirmation;
    }

    /**
     * Empty when the user does not exist or the password is wrong.
     * @throws ForbiddenException when the password is right but the address is not confirmed yet
     */
    public Optional<LoginResponseDTO> login(LoginRequestDTO request) {
        return findByUsernameOrEmail(request.getUsernameOrEmail())
                .flatMap(user -> authenticate(user.getUsername(), request.getPassword()))
                .map(this::requireConfirmedEmail)
                .map(this::toLoginResponse);
    }

    /** Checks the code first, so a request without the code learns nothing about existing accounts. */
    public AppUser register(RegisterRequestDTO request) {
        requireRegistrationCode(request.getRegistrationCode());
        if (userGateway.existsByUsername(request.getUsername())) {
            throw new IllegalArgumentException("Username already taken");
        }
        if (userGateway.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email already registered");
        }
        final AppUser newUser = AppUser.builder()
                .username(request.getUsername())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(RoleEnum.USER)
                .emailVerified(!emailConfirmation.isRequired())
                .build();
        final AppUser savedUser = userGateway.save(newUser);
        newUserInitializers.forEach(initializer -> initializer.initializeFor(savedUser));
        if (!savedUser.isEmailVerified()) {
            emailConfirmation.startFor(savedUser);
        }
        return savedUser;
    }

    public boolean isRegistrationOpen() {
        return registrationAccess.isOpen();
    }

    public boolean isUsernameAvailable(String username) {
        return !userGateway.existsByUsername(username);
    }

    public boolean isEmailAvailable(String email) {
        return !userGateway.existsByEmail(email);
    }

    private void requireRegistrationCode(String registrationCode) {
        if (!registrationAccess.isOpen()) {
            throw new ForbiddenException(REGISTRATION_CLOSED);
        }
        if (!registrationAccess.accepts(registrationCode)) {
            throw new ForbiddenException(REGISTRATION_CODE_INVALID);
        }
    }

    private Optional<AppUser> findByUsernameOrEmail(String usernameOrEmail) {
        return usernameOrEmail.contains(EMAIL_MARKER)
                ? userGateway.findByEmail(usernameOrEmail)
                : userGateway.findByUsername(usernameOrEmail);
    }

    private Optional<AppUser> authenticate(String username, String rawPassword) {
        return userGateway.findByUsername(username)
                .filter(user -> passwordEncoder.matches(rawPassword, user.getPassword()));
    }

    // Checked only while mails work: when the server loses its mail configuration, nobody stays locked out.
    private AppUser requireConfirmedEmail(AppUser user) {
        if (!user.isEmailVerified() && emailConfirmation.isRequired()) {
            throw new ForbiddenException(EMAIL_NOT_CONFIRMED);
        }
        return user;
    }

    private LoginResponseDTO toLoginResponse(AppUser user) {
        final String role = user.getRole().name();
        return new LoginResponseDTO(
                tokenIssuer.issueToken(user.getUsername(), role),
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                role,
                TOKEN_LIFETIME_MS);
    }
}
