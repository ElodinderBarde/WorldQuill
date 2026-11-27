package ch.Elodin.RealmQuill.core.framework.config;

import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.usecase.UserAccountInteractor;
import ch.Elodin.RealmQuill.slices.notes.usecase.NotesBootstrapInteractor;
import ch.Elodin.RealmQuill.slices.notes.usecase.NotesSyncInteractor;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Configuration;

import java.util.Optional;

/** Secures stored passwords, seeds the default user and mirrors the world data into the notes at every start. */
@Configuration
public class DataInitializer implements CommandLineRunner {

    private final UserAccountInteractor userAccountInteractor;
    private final NotesSyncInteractor notesSyncInteractor;
    private final NotesBootstrapInteractor notesBootstrapInteractor;
    private final String defaultUserPassword;

    public DataInitializer(UserAccountInteractor userAccountInteractor,
                           NotesSyncInteractor notesSyncInteractor,
                           NotesBootstrapInteractor notesBootstrapInteractor,
                           @Value("${app.default-user.password:}") String defaultUserPassword) {
        this.userAccountInteractor = userAccountInteractor;
        this.notesSyncInteractor = notesSyncInteractor;
        this.notesBootstrapInteractor = notesBootstrapInteractor;
        this.defaultUserPassword = defaultUserPassword;
    }

    @Override
    public void run(String... args) {
        userAccountInteractor.hashPlainTextPasswords();
        final AppUser user = userAccountInteractor.ensureDefaultUser(
                Optional.of(defaultUserPassword).filter(password -> !password.isBlank()));
        notesSyncInteractor.getOrCreateCategory(user);
        notesSyncInteractor.fullSync(user);
        notesBootstrapInteractor.ensureWelcomeNote(user);
    }
}
