package ch.Elodin.RealmQuill.slices.notes.usecase;

import ch.Elodin.RealmQuill.slices.notes.usecase.model.trash.TrashRequestDTO;

import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesCategory;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesFolder;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesNote;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.request.FolderMoveDTO;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.request.FolderRenameDTO;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.request.FolderWriteDTO;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.function.BiFunction;
import java.util.function.Function;

/**
 * Folder use cases. All methods run in one transaction; the caller passes a presenter,
 * so the response is built while lazy relations can still be loaded.
 */
@Service
public class WorldNotesFolderInteractor {

    private final WorldNotesFolderGateway folderGateway;
    private final WorldNotesCategoryGateway categoryGateway;
    private final WorldNotesNoteGateway noteGateway;
    private final CurrentUserGateway currentUserGateway;
    private final NotesBootstrapInteractor bootstrapInteractor;
    private final NotesTrashInteractor trashInteractor;

    public WorldNotesFolderInteractor(WorldNotesFolderGateway folderGateway,
                                      WorldNotesCategoryGateway categoryGateway,
                                      WorldNotesNoteGateway noteGateway,
                                      CurrentUserGateway currentUserGateway,
                                      NotesBootstrapInteractor bootstrapInteractor,
                                      NotesTrashInteractor trashInteractor) {
        this.folderGateway = folderGateway;
        this.categoryGateway = categoryGateway;
        this.noteGateway = noteGateway;
        this.currentUserGateway = currentUserGateway;
        this.bootstrapInteractor = bootstrapInteractor;
        this.trashInteractor = trashInteractor;
    }

    @Transactional
    public <R> R createFolder(FolderWriteDTO request, Function<WorldNotesFolder, R> presenter) {
        final AppUser user = currentUserGateway.currentUser();
        final WorldNotesFolder folder = new WorldNotesFolder();
        folder.setUser(user);
        folder.setName(request.name());
        folder.setCreatedAt(Instant.now());
        folder.setUpdatedAt(Instant.now());
        folder.setVersion(0L);
        if (request.factionId() != null) {
            if (request.parentId() != null) {
                throw new IllegalArgumentException("Ein Ordner einer Fraktion hat keinen uebergeordneten Ordner.");
            }
            if (!folderGateway.isOwnFaction(request.factionId(), user.getId())) {
                throw new IllegalArgumentException("Fraktion nicht gefunden.");
            }
            folder.setFactionId(request.factionId());
        } else if (request.parentId() != null) {
            folder.setParentFolder(findOwnFolder(request.parentId(), user, "Parent folder not found"));
        }
        if (request.categoryId() != null) {
            folder.setCategory(findCategory(request.categoryId()));
        }
        return presenter.apply(folderGateway.save(folder));
    }

    @Transactional
    public <R> R updateFolder(Long id, FolderWriteDTO request, Function<WorldNotesFolder, R> presenter) {
        final AppUser user = currentUserGateway.currentUser();
        final WorldNotesFolder folder = findOwnFolder(id, user, "Folder not found");
        if (!isBlank(request.name())) {
            folder.setName(request.name());
        }
        if (request.categoryId() != null) {
            folder.setCategory(findCategory(request.categoryId()));
        }
        folder.setParentFolder(request.parentId() != null ? newParentOf(folder, request.parentId(), user) : null);
        if (request.parentId() != null) {
            folder.setFactionId(null);
        }
        folder.setUpdatedAt(Instant.now());
        return presenter.apply(folderGateway.save(folder));
    }

    /** The folder goes with its content into the recycle bin (24 hours restorable). */
    @Transactional
    public void deleteFolder(Long id) {
        trashInteractor.moveToTrash(new TrashRequestDTO(List.of(id), List.of()));
    }

    @Transactional
    public <R> R moveFolder(Long id, FolderMoveDTO request, Function<WorldNotesFolder, R> presenter) {
        final WorldNotesFolder folder = findOwnFolder(id);
        final WorldNotesFolder newParent = findOwnFolder(request.parentId());
        if (isAncestorOf(folder, newParent)) {
            throw new IllegalArgumentException("Cannot move folder inside itself.");
        }
        folder.setParentFolder(newParent);
        // Inside another folder it no longer is a top folder of a faction.
        folder.setFactionId(null);
        folder.setUpdatedAt(Instant.now());
        return presenter.apply(folderGateway.save(folder));
    }

    @Transactional
    public <R> R renameFolder(Long id, FolderRenameDTO request, Function<WorldNotesFolder, R> presenter) {
        final WorldNotesFolder folder = findOwnFolder(id);
        if (!isBlank(request.name())) {
            folder.setName(request.name());
        }
        folder.setUpdatedAt(Instant.now());
        return presenter.apply(folderGateway.save(folder));
    }

    @Transactional
    public <R> R getAllFolders(Function<List<WorldNotesFolder>, R> presenter) {
        return presenter.apply(folderGateway.findAllByUser(currentUserGateway.currentUser()));
    }

    /** The presenter gets all folders and all notes of the user and builds the tree. */
    @Transactional
    public <R> R getFolderTree(BiFunction<List<WorldNotesFolder>, List<WorldNotesNote>, R> presenter) {
        final AppUser user = currentUserGateway.currentUser();
        bootstrapInteractor.ensureRootFolder(user);
        return presenter.apply(folderGateway.findAllByUser(user), noteGateway.findFreeNotesByUserId(user.getId()));
    }

    private WorldNotesFolder newParentOf(WorldNotesFolder folder, Long parentId, AppUser user) {
        final WorldNotesFolder newParent = findOwnFolder(parentId, user, "Parent folder not found");
        if (isAncestorOf(folder, newParent)) {
            throw new IllegalArgumentException("Cannot assign child as parent (circular reference).");
        }
        return newParent;
    }

    private boolean isAncestorOf(WorldNotesFolder ancestor, WorldNotesFolder node) {
        WorldNotesFolder current = node;
        while (current != null) {
            if (current.getId().equals(ancestor.getId())) {
                return true;
            }
            current = current.getParentFolder();
        }
        return false;
    }

    private WorldNotesFolder findOwnFolder(Long id) {
        return findOwnFolder(id, currentUserGateway.currentUser(), "Folder not found: " + id);
    }

    private WorldNotesFolder findOwnFolder(Long id, AppUser user, String errorMessage) {
        return folderGateway.findByIdAndUser(id, user)
                .orElseThrow(() -> new IllegalArgumentException(errorMessage));
    }

    private WorldNotesCategory findCategory(Long categoryId) {
        return categoryGateway.findById(categoryId)
                .orElseThrow(() -> new IllegalArgumentException("Category not found"));
    }

    private boolean isBlank(String text) {
        return text == null || text.isBlank();
    }
}
