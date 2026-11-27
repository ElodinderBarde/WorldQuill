package ch.Elodin.RealmQuill.slices.notes.usecase;

import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.usecase.NewUserInitializer;
import ch.Elodin.RealmQuill.slices.notes.entity.NotesDefaults;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesCategory;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesFolder;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesNote;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

/** Start data of the notes area: default folder, first notes, root folder, welcome note. */
@Service
public class NotesBootstrapInteractor implements NewUserInitializer {

    private static final Logger LOG = LoggerFactory.getLogger(NotesBootstrapInteractor.class);

    private final WorldNotesFolderGateway folderGateway;
    private final WorldNotesNoteGateway noteGateway;
    private final NotesStructureBuilder structureBuilder;

    public NotesBootstrapInteractor(WorldNotesFolderGateway folderGateway,
                                    WorldNotesNoteGateway noteGateway,
                                    NotesStructureBuilder structureBuilder) {
        this.folderGateway = folderGateway;
        this.noteGateway = noteGateway;
        this.structureBuilder = structureBuilder;
    }

    @Override
    public void initializeFor(AppUser user) {
        final WorldNotesCategory category = structureBuilder.getOrCreateCategory(user);
        final WorldNotesFolder root = folderGateway.findByNameAndUser(NotesDefaults.USER_ROOT_LOOKUP_NAME, user)
                .orElseGet(() -> createUserRootFolder(user, category));

        if (noteGateway.findAllByUser(user).isEmpty()) {
            saveNote(NotesDefaults.FIRST_NOTE_TITLE, NotesDefaults.FIRST_NOTE_CONTENT, root, user);
            saveNote(NotesDefaults.WELCOME_NOTE_TITLE, NotesDefaults.WELCOME_NOTE_CONTENT, root, user);
        }
    }

    @Transactional
    public WorldNotesFolder ensureRootFolder(AppUser user) {
        final List<WorldNotesFolder> roots = folderGateway.findRootFolders(user);
        if (!roots.isEmpty()) {
            return roots.getFirst();
        }
        initializeFor(user);
        final WorldNotesFolder root = new WorldNotesFolder();
        root.setUser(user);
        root.setCreatedAt(Instant.now());
        root.setUpdatedAt(Instant.now());
        root.setVersion(0L);
        return folderGateway.save(root);
    }

    public void ensureWelcomeNote(AppUser user) {
        if (noteGateway.findByTitleAndUser(NotesDefaults.WELCOME_NOTE_TITLE, user).isPresent()) {
            return;
        }
        final WorldNotesFolder mainFolder = structureBuilder.getOrCreateFolder(
                NotesDefaults.MAIN_FOLDER_NAME, user, structureBuilder.getOrCreateCategory(user), null);
        saveNote(NotesDefaults.WELCOME_NOTE_TITLE, NotesDefaults.WELCOME_NOTE_CONTENT, mainFolder, user);
        LOG.info("Begrüßungsnotiz erstellt");
    }

    private WorldNotesFolder createUserRootFolder(AppUser user, WorldNotesCategory category) {
        final WorldNotesFolder folder = new WorldNotesFolder();
        folder.setName(NotesDefaults.USER_ROOT_FOLDER_NAME);
        folder.setUser(user);
        folder.setCategory(category);
        return folderGateway.save(folder);
    }

    private void saveNote(String title, String content, WorldNotesFolder folder, AppUser user) {
        final WorldNotesNote note = new WorldNotesNote();
        note.setTitle(title);
        note.setContent(content);
        note.setUser(user);
        note.setFolder(folder);
        noteGateway.save(note);
    }
}
