package ch.Elodin.RealmQuill.core.framework.config;

import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.usecase.UserAccountInteractor;
import ch.Elodin.RealmQuill.slices.notes.usecase.NotesBootstrapInteractor;
import ch.Elodin.RealmQuill.slices.notes.usecase.NotesSyncInteractor;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Configuration;

/** Seeds the default user and mirrors the world data into the notes at every start. */
@Configuration
public class DataInitializer implements CommandLineRunner {

    private final UserAccountInteractor userAccountInteractor;
    private final NotesSyncInteractor notesSyncInteractor;
    private final NotesBootstrapInteractor notesBootstrapInteractor;

    public DataInitializer(UserAccountInteractor userAccountInteractor,
                           NotesSyncInteractor notesSyncInteractor,
                           NotesBootstrapInteractor notesBootstrapInteractor) {
        this.userAccountInteractor = userAccountInteractor;
        this.notesSyncInteractor = notesSyncInteractor;
        this.notesBootstrapInteractor = notesBootstrapInteractor;
    }

    @Override
    public void run(String... args) {
        final AppUser user = userAccountInteractor.ensureDefaultUser();
        notesSyncInteractor.getOrCreateCategory(user);
        notesSyncInteractor.fullSync(user);
        notesBootstrapInteractor.ensureWelcomeNote(user);
    }
}
