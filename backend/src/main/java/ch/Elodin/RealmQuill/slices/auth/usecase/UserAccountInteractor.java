package ch.Elodin.RealmQuill.slices.auth.usecase;

import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.entity.DefaultUser;
import ch.Elodin.RealmQuill.slices.auth.entity.RoleEnum;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.regex.Pattern;

/** Seed user and maintenance of stored passwords. */
@Service
public class UserAccountInteractor {

    private static final Logger LOG = LoggerFactory.getLogger(UserAccountInteractor.class);

    // BCrypt result: $2a$, $2b$ or $2y$, cost, 53 characters salt and hash.
    private static final Pattern BCRYPT_HASH = Pattern.compile("^\\$2[aby]?\\$\\d{2}\\$[./A-Za-z0-9]{53}$");

    private final AppUserGateway userGateway;
    private final PasswordEncoder passwordEncoder;

    public UserAccountInteractor(AppUserGateway userGateway, PasswordEncoder passwordEncoder) {
        this.userGateway = userGateway;
        this.passwordEncoder = passwordEncoder;
    }

    /**
     * @param initialPassword password for a newly created seed user. Empty: the seed user gets a random
     *                        password and cannot log in. It then only serves as user while the login is off.
     */
    public AppUser ensureDefaultUser(Optional<String> initialPassword) {
        return userGateway.findByUsername(DefaultUser.USERNAME)
                .orElseGet(() -> createDefaultUser(initialPassword));
    }

    /**
     * The former endpoint /api/users/register stored passwords as plain text.
     * This replaces every stored value that is not a BCrypt hash by its hash.
     * @return number of changed users
     */
    @Transactional
    public int hashPlainTextPasswords() {
        final List<AppUser> usersWithPlainText = userGateway.findAll().stream()
                .filter(user -> !isBcryptHash(user.getPassword()))
                .toList();
        usersWithPlainText.forEach(user -> {
            user.setPassword(passwordEncoder.encode(user.getPassword()));
            userGateway.save(user);
        });
        if (!usersWithPlainText.isEmpty()) {
            LOG.warn("{} Passwoerter lagen im Klartext vor und sind jetzt gehasht.", usersWithPlainText.size());
        }
        return usersWithPlainText.size();
    }

    private boolean isBcryptHash(String storedPassword) {
        return storedPassword != null && BCRYPT_HASH.matcher(storedPassword).matches();
    }

    private AppUser createDefaultUser(Optional<String> initialPassword) {
        final AppUser user = new AppUser();
        user.setUsername(DefaultUser.USERNAME);
        user.setEmail(DefaultUser.EMAIL);
        user.setPassword(passwordEncoder.encode(initialPassword.orElseGet(() -> UUID.randomUUID().toString())));
        user.setRole(RoleEnum.ADMIN);
        // The address of the seed user is a placeholder; no mail can confirm it.
        user.setEmailVerified(true);
        final AppUser saved = userGateway.save(user);
        if (initialPassword.isEmpty()) {
            LOG.warn("Default-User '{}' ohne Login-Passwort erstellt (DEFAULT_USER_PASSWORD nicht gesetzt).",
                    DefaultUser.USERNAME);
        } else {
            LOG.info("Default-User '{}' erstellt", DefaultUser.USERNAME);
        }
        return saved;
    }
}
