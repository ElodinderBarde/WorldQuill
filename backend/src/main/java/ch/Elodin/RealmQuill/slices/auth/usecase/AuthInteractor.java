package ch.Elodin.RealmQuill.slices.auth.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.ForbiddenException;
import ch.Elodin.RealmQuill.core.usecase.security.TokenIssuer;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.entity.LoginOrigin;
import ch.Elodin.RealmQuill.slices.auth.entity.LoginOutcome;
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
    private final LoginGuard loginGuard;
    private final AccountActivation accountActivation;

    public AuthInteractor(AppUserGateway userGateway, PasswordEncoder passwordEncoder, TokenIssuer tokenIssuer,
                          List<NewUserInitializer> newUserInitializers, RegistrationAccess registrationAccess,
                          EmailConfirmationInteractor emailConfirmation, LoginGuard loginGuard,
                          AccountActivation accountActivation) {
        this.userGateway = userGateway;
        this.passwordEncoder = passwordEncoder;
        this.tokenIssuer = tokenIssuer;
        this.newUserInitializers = List.copyOf(newUserInitializers);
        this.registrationAccess = registrationAccess;
        this.emailConfirmation = emailConfirmation;
        this.loginGuard = loginGuard;
        this.accountActivation = accountActivation;
    }

    /**
     * Empty when the user does not exist or the password is wrong. Every attempt goes into the login log; the failures
     * of an account count under its name, also when the login used the email address.
     * @throws ForbiddenException when the password is right but the address is not confirmed yet
     * @throws ch.Elodin.RealmQuill.core.usecase.exception.TooManyRequestsException after too many failed attempts
     */
    public Optional<LoginResponseDTO> login(LoginRequestDTO request, LoginOrigin origin) {
        final Optional<AppUser> account = findByUsernameOrEmail(request.getUsernameOrEmail());
        final String name = account.map(AppUser::getUsername).orElse(request.getUsernameOrEmail());
        final Long accountId = account.map(AppUser::getId).orElse(null);
        loginGuard.requireNotLocked(name, origin);
        final Optional<AppUser> user = account.filter(found -> passwordEncoder.matches(request.getPassword(), found.getPassword()));
        if (user.isEmpty()) {
            loginGuard.record(name, accountId, LoginOutcome.WRONG_CREDENTIALS, origin);
            return Optional.empty();
        }
        try {
            requireConfirmedEmail(user.get());
        } catch (ForbiddenException e) {
            loginGuard.record(name, accountId, LoginOutcome.EMAIL_NOT_CONFIRMED, origin);
            throw e;
        }
        loginGuard.record(name, accountId, LoginOutcome.SUCCESS, origin);
        return user.map(this::toLoginResponse);
    }

    /**
     * Login into the demo account of the landing page, without password. Only an account with the mark "read only"
     * can be the demo: a writable account is never handed out. Empty without demo account.
     */
    public Optional<LoginResponseDTO> demoLogin(String demoUsername, LoginOrigin origin) {
        if (demoUsername == null || demoUsername.isBlank()) {
            return Optional.empty();
        }
        final Optional<AppUser> demo = userGateway.findByUsername(demoUsername.trim()).filter(AppUser::isReadOnly);
        demo.ifPresent(user -> loginGuard.record(user.getUsername(), user.getId(), LoginOutcome.SUCCESS, origin));
        return demo.map(this::toLoginResponse);
    }

    /** True when the demo account exists and may only read. */
    @Transactional(readOnly = true)
    public boolean isDemoAvailable(String demoUsername) {
        return demoUsername != null && !demoUsername.isBlank()
                && userGateway.findByUsername(demoUsername.trim()).filter(AppUser::isReadOnly).isPresent();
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
        if (savedUser.isEmailVerified()) {
            accountActivation.activated(savedUser.getId());
        } else {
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
