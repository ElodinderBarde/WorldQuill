package ch.Elodin.RealmQuill.slices.auth.usecase;

import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.entity.DefaultUser;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class UserAccountInteractorTest {

    private static final String PLAIN_TEXT = "geheim";
    private static final String SEED_PASSWORD = "seed-passwort";

    // Low cost keeps the test fast; the production encoder uses the default cost.
    private static final int TEST_BCRYPT_COST = 4;

    private final PasswordEncoder passwordEncoder = new BCryptPasswordEncoder(TEST_BCRYPT_COST);
    private AppUserGateway userGateway;
    private UserAccountInteractor interactor;

    @BeforeEach
    void setUp() {
        userGateway = mock(AppUserGateway.class);
        when(userGateway.save(any())).thenAnswer(invocation -> invocation.getArgument(0));
        interactor = new UserAccountInteractor(userGateway, passwordEncoder);
    }

    @Test
    void hashPlainTextPasswords_hashesOnlyPlainText() {
        final AppUser plainUser = userWithPassword(PLAIN_TEXT);
        final String existingHash = passwordEncoder.encode(PLAIN_TEXT);
        final AppUser hashedUser = userWithPassword(existingHash);
        when(userGateway.findAll()).thenReturn(List.of(plainUser, hashedUser));

        final int changed = interactor.hashPlainTextPasswords();

        assertEquals(1, changed);
        assertNotEquals(PLAIN_TEXT, plainUser.getPassword());
        assertTrue(passwordEncoder.matches(PLAIN_TEXT, plainUser.getPassword()));
        assertEquals(existingHash, hashedUser.getPassword());
        verify(userGateway).save(plainUser);
        verify(userGateway, never()).save(hashedUser);
    }

    @Test
    void ensureDefaultUser_storesHashOfConfiguredPassword() {
        when(userGateway.findByUsername(DefaultUser.USERNAME)).thenReturn(Optional.empty());

        final AppUser user = interactor.ensureDefaultUser(Optional.of(SEED_PASSWORD));

        assertNotEquals(SEED_PASSWORD, user.getPassword());
        assertTrue(passwordEncoder.matches(SEED_PASSWORD, user.getPassword()));
    }

    @Test
    void ensureDefaultUser_withoutPassword_cannotLogInWithEmptyPassword() {
        when(userGateway.findByUsername(DefaultUser.USERNAME)).thenReturn(Optional.empty());

        final AppUser user = interactor.ensureDefaultUser(Optional.empty());

        assertFalse(passwordEncoder.matches("", user.getPassword()));
    }

    private static AppUser userWithPassword(String password) {
        final AppUser user = new AppUser();
        user.setPassword(password);
        return user;
    }
}
