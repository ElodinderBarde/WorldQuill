package ch.Elodin.RealmQuill.slices.auth.usecase;

import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.entity.DefaultUser;
import ch.Elodin.RealmQuill.slices.auth.entity.RoleEnum;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

/** Older user endpoints (/api/users) and the seed user. */
@Service
public class UserAccountInteractor {

    private static final Logger LOG = LoggerFactory.getLogger(UserAccountInteractor.class);

    private final AppUserGateway userGateway;
    private final NewUserInitializer newUserInitializer;
    private final PasswordEncoder passwordEncoder;

    public UserAccountInteractor(AppUserGateway userGateway, NewUserInitializer newUserInitializer,
                                 PasswordEncoder passwordEncoder) {
        this.userGateway = userGateway;
        this.newUserInitializer = newUserInitializer;
        this.passwordEncoder = passwordEncoder;
    }

    /** Saves the user as sent (no password hashing) and creates the default notes. */
    public AppUser register(AppUser appUser) {
        final AppUser savedUser = userGateway.save(appUser);
        newUserInitializer.initializeFor(appUser);
        return savedUser;
    }

    public Optional<AppUser> login(String email, String password) {
        return userGateway.findByEmailAndPassword(email, password);
    }

    public List<AppUser> getAll() {
        return userGateway.findAll();
    }

    public AppUser ensureDefaultUser() {
        return userGateway.findByUsername(DefaultUser.USERNAME).orElseGet(this::createDefaultUser);
    }

    private AppUser createDefaultUser() {
        final AppUser user = new AppUser();
        user.setUsername(DefaultUser.USERNAME);
        user.setEmail(DefaultUser.EMAIL);
        user.setPassword(passwordEncoder.encode(DefaultUser.INITIAL_PASSWORD));
        user.setRole(RoleEnum.ADMIN);
        final AppUser saved = userGateway.save(user);
        LOG.info("Default-User '{}' erstellt", DefaultUser.USERNAME);
        return saved;
    }
}
