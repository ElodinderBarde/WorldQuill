package ch.Elodin.RealmQuill.slices.notes.usecase;

import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.notes.entity.NotesDefaults;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesCategory;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesFolder;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesNote;

import org.springframework.stereotype.Component;

/** Idempotent "get or create" steps for categories, folders and notes. */
@Component
public class NotesStructureBuilder {

    private final WorldNotesCategoryGateway categoryGateway;
    private final WorldNotesFolderGateway folderGateway;
    private final WorldNotesNoteGateway noteGateway;

    public NotesStructureBuilder(WorldNotesCategoryGateway categoryGateway,
                                 WorldNotesFolderGateway folderGateway,
                                 WorldNotesNoteGateway noteGateway) {
        this.categoryGateway = categoryGateway;
        this.folderGateway = folderGateway;
        this.noteGateway = noteGateway;
    }

    public WorldNotesCategory getOrCreateCategory(AppUser user) {
        return categoryGateway.findByNameAndUser(NotesDefaults.CATEGORY_NAME, user)
                .orElseGet(() -> createCategory(user));
    }

    public WorldNotesFolder getOrCreateFolder(String name, AppUser user,
                                              WorldNotesCategory category, WorldNotesFolder parent) {
        return folderGateway.findByNameAndUserAndParentFolder(name, user, parent)
                .orElseGet(() -> createFolder(name, user, category, parent));
    }

    /** Creates the note, or moves an existing note without folder into the folder. */
    public void syncNote(String title, String content, WorldNotesFolder folder,
                         AppUser user, WorldNotesCategory category) {
        noteGateway.findByTitleAndUser(title, user).ifPresentOrElse(
                existing -> attachToFolderIfLoose(existing, folder),
                () -> createNote(title, content, folder, user, category));
    }

    private WorldNotesCategory createCategory(AppUser user) {
        final WorldNotesCategory category = new WorldNotesCategory();
        category.setName(NotesDefaults.CATEGORY_NAME);
        category.setUser(user);
        return categoryGateway.save(category);
    }

    private WorldNotesFolder createFolder(String name, AppUser user,
                                          WorldNotesCategory category, WorldNotesFolder parent) {
        final WorldNotesFolder folder = new WorldNotesFolder();
        folder.setName(name);
        folder.setUser(user);
        folder.setCategory(category);
        folder.setParentFolder(parent);
        return folderGateway.save(folder);
    }

    private void attachToFolderIfLoose(WorldNotesNote note, WorldNotesFolder folder) {
        if (note.getFolder() == null) {
            note.setFolder(folder);
            noteGateway.save(note);
        }
    }

    private void createNote(String title, String content, WorldNotesFolder folder,
                            AppUser user, WorldNotesCategory category) {
        final WorldNotesNote note = new WorldNotesNote();
        note.setTitle(title);
        note.setContent(content != null ? content : "");
        note.setFolder(folder);
        note.setUser(user);
        note.setCategory(category);
        noteGateway.save(note);
    }
}
