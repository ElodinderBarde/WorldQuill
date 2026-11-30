package ch.Elodin.RealmQuill.slices.notes.usecase;

import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.notes.entity.NotesDefaults;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesCategory;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesFolder;

import org.springframework.stereotype.Component;

/** Idempotent "get or create" steps for categories and folders. */
@Component
public class NotesStructureBuilder {

    private final WorldNotesCategoryGateway categoryGateway;
    private final WorldNotesFolderGateway folderGateway;

    public NotesStructureBuilder(WorldNotesCategoryGateway categoryGateway,
                                 WorldNotesFolderGateway folderGateway) {
        this.categoryGateway = categoryGateway;
        this.folderGateway = folderGateway;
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
}
