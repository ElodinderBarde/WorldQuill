package ch.Elodin.RealmQuill.slices.notes.usecase;

import ch.Elodin.RealmQuill.core.entity.BaseEntity;
import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import ch.Elodin.RealmQuill.slices.notes.entity.NoteKind;
import ch.Elodin.RealmQuill.slices.notes.entity.NotesTrashItem;
import ch.Elodin.RealmQuill.slices.notes.entity.TrashItemType;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesCategory;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesFolder;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesNote;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.trash.RestoredItemDTO;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.trash.TrashItemDTO;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.trash.TrashRequestDTO;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.trash.TrashedFolder;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.trash.TrashedNote;

import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Recycle bin of the free notes and folders. A deleted item is kept as snapshot for the retention time
 * (24 hours) and can be restored; afterwards purgeExpired() deletes it finally.
 * Notes of entities (NPC, shop ...) are not handled here: they belong to their entity.
 */
public class NotesTrashInteractor {

    static final String ROOT_FOLDER_MESSAGE = "Der Hauptordner kann nicht gelöscht werden.";
    static final String ENTITY_NOTE_MESSAGE = "Die Notiz eines Eintrags (NPC, Shop ...) kommt nicht in den Papierkorb.";
    private static final String ENTRY_NAME = "Papierkorb-Eintrag";
    private static final String UNNAMED_FOLDER = "Ordner";

    private final NotesTrashGateway trashGateway;
    private final TrashPayloadCodec payloadCodec;
    private final WorldNotesFolderGateway folderGateway;
    private final WorldNotesNoteGateway noteGateway;
    private final WorldNotesCategoryGateway categoryGateway;
    private final CurrentUserGateway currentUserGateway;
    private final NotesBootstrapInteractor bootstrapInteractor;
    private final Clock clock;
    private final Duration retention;

    public NotesTrashInteractor(NotesTrashGateway trashGateway, TrashPayloadCodec payloadCodec,
                                WorldNotesFolderGateway folderGateway, WorldNotesNoteGateway noteGateway,
                                WorldNotesCategoryGateway categoryGateway, CurrentUserGateway currentUserGateway,
                                NotesBootstrapInteractor bootstrapInteractor, Clock clock, Duration retention) {
        this.trashGateway = trashGateway;
        this.payloadCodec = payloadCodec;
        this.folderGateway = folderGateway;
        this.noteGateway = noteGateway;
        this.categoryGateway = categoryGateway;
        this.currentUserGateway = currentUserGateway;
        this.bootstrapInteractor = bootstrapInteractor;
        this.clock = clock;
        this.retention = retention;
    }

    /**
     * Moves the folders (with content) and free notes into the recycle bin. Items inside a selected folder
     * are part of the folder entry and get no entry of their own.
     *
     * @return number of new recycle bin entries
     */
    @Transactional
    public int moveToTrash(TrashRequestDTO request) {
        final AppUser user = currentUserGateway.currentUser();
        final List<WorldNotesFolder> folders = request.folderIds().stream().distinct()
                .map(id -> findOwnFolder(id, user)).toList();
        // The root folder cannot go; a top folder of a faction (also without parent) can.
        if (folders.stream().anyMatch(folder -> folder.getParentFolder() == null && folder.getFactionId() == null)) {
            throw new IllegalArgumentException(ROOT_FOLDER_MESSAGE);
        }
        final Set<Long> selectedFolderIds = folders.stream().map(WorldNotesFolder::getId).collect(Collectors.toSet());
        final List<WorldNotesFolder> topFolders = folders.stream()
                .filter(folder -> !hasAncestorIn(folder.getParentFolder(), selectedFolderIds)).toList();
        final List<WorldNotesNote> notes = request.noteIds().stream().distinct()
                .map(id -> findOwnFreeNote(id, user))
                .filter(note -> !hasAncestorIn(note.getFolder(), selectedFolderIds)).toList();

        final Instant now = clock.instant();
        topFolders.forEach(folder -> trashFolder(folder, user, now));
        notes.forEach(note -> trashNote(note, user, now));
        return topFolders.size() + notes.size();
    }

    @Transactional(readOnly = true)
    public List<TrashItemDTO> list() {
        final AppUser user = currentUserGateway.currentUser();
        return trashGateway.findByUserDeletedAfter(user, oldestKeptDeletion()).stream()
                .map(item -> new TrashItemDTO(item.getId(), item.getItemType(), item.getTitle(), item.getNoteCount(),
                        item.getDeletedAt(), item.expiresAt(retention)))
                .toList();
    }

    /** Restores the item into its former folder, or into the root folder when that folder no longer exists. */
    @Transactional
    public RestoredItemDTO restore(Long trashItemId) {
        final AppUser user = currentUserGateway.currentUser();
        final NotesTrashItem item = findOwnItem(trashItemId, user);
        final WorldNotesFolder parent = restoreTarget(item.getParentFolderId(), user);
        final RestoredItemDTO restored = switch (item.getItemType()) {
            case NOTE -> {
                final WorldNotesNote note = restoreNote(payloadCodec.read(item.getPayload(), TrashedNote.class), parent, user);
                yield new RestoredItemDTO(TrashItemType.NOTE, note.getId(), parent.getId());
            }
            case FOLDER -> {
                final WorldNotesFolder folder = restoreFolder(
                        payloadCodec.read(item.getPayload(), TrashedFolder.class), parent, user);
                yield new RestoredItemDTO(TrashItemType.FOLDER, folder.getId(), parent.getId());
            }
        };
        trashGateway.delete(item);
        return restored;
    }

    @Transactional
    public void deleteForever(Long trashItemId) {
        trashGateway.delete(findOwnItem(trashItemId, currentUserGateway.currentUser()));
    }

    /** Final deletion of every entry older than the retention time (all users; called by the scheduler). */
    @Transactional
    public int purgeExpired() {
        return trashGateway.deleteDeletedBefore(oldestKeptDeletion());
    }

    private Instant oldestKeptDeletion() {
        return clock.instant().minus(retention);
    }

    private void trashFolder(WorldNotesFolder folder, AppUser user, Instant now) {
        final TrashedFolder snapshot = snapshotOf(folder);
        trashGateway.save(new NotesTrashItem(user, TrashItemType.FOLDER, nameOf(folder), snapshot.noteCount(),
                folder.getParentFolder().getId(), payloadCodec.write(snapshot), now));
        deleteRecursively(folder);
    }

    private void trashNote(WorldNotesNote note, AppUser user, Instant now) {
        final Long folderId = note.getFolder() == null ? null : note.getFolder().getId();
        trashGateway.save(new NotesTrashItem(user, TrashItemType.NOTE, note.getTitle(), 1, folderId,
                payloadCodec.write(snapshotOf(note)), now));
        if (note.getFolder() != null) {
            note.getFolder().getNotes().remove(note);
        }
        noteGateway.delete(note);
    }

    private TrashedFolder snapshotOf(WorldNotesFolder folder) {
        return new TrashedFolder(nameOf(folder), categoryIdOf(folder.getCategory()),
                folderGateway.findByParentFolder(folder).stream().map(this::snapshotOf).toList(),
                folder.getNotes().stream().map(this::snapshotOf).toList());
    }

    private TrashedNote snapshotOf(WorldNotesNote note) {
        return new TrashedNote(note.getTitle(), note.getContent(), categoryIdOf(note.getCategory()));
    }

    private void deleteRecursively(WorldNotesFolder folder) {
        // Copy: each child removes itself from the children list of its parent.
        List.copyOf(folderGateway.findByParentFolder(folder)).forEach(this::deleteRecursively);
        if (folder.getParentFolder() != null) {
            folder.getParentFolder().getChildren().remove(folder);
        }
        folderGateway.delete(folder);
    }

    private WorldNotesFolder restoreFolder(TrashedFolder snapshot, WorldNotesFolder parent, AppUser user) {
        final WorldNotesFolder folder = new WorldNotesFolder();
        folder.setName(snapshot.name());
        folder.setUser(user);
        folder.setParentFolder(parent);
        folder.setCategory(categoryOf(snapshot.categoryId()));
        stamp(folder);
        final WorldNotesFolder saved = folderGateway.save(folder);
        snapshot.notes().forEach(note -> restoreNote(note, saved, user));
        snapshot.children().forEach(child -> restoreFolder(child, saved, user));
        return saved;
    }

    private WorldNotesNote restoreNote(TrashedNote snapshot, WorldNotesFolder folder, AppUser user) {
        final WorldNotesNote note = new WorldNotesNote();
        note.setTitle(snapshot.title());
        note.setContent(snapshot.content());
        note.setKind(NoteKind.FREE);
        note.setUser(user);
        note.setFolder(folder);
        note.setCategory(categoryOf(snapshot.categoryId()));
        stamp(note);
        return noteGateway.save(note);
    }

    private void stamp(BaseEntity entity) {
        final Instant now = clock.instant();
        entity.setCreatedAt(now);
        entity.setUpdatedAt(now);
        entity.setVersion(0L);
    }

    private WorldNotesFolder restoreTarget(Long parentFolderId, AppUser user) {
        if (parentFolderId != null) {
            final var parent = folderGateway.findByIdAndUser(parentFolderId, user);
            if (parent.isPresent()) {
                return parent.get();
            }
        }
        return bootstrapInteractor.ensureRootFolder(user);
    }

    private WorldNotesCategory categoryOf(Long categoryId) {
        return categoryId == null ? null : categoryGateway.findById(categoryId).orElse(null);
    }

    private static Long categoryIdOf(WorldNotesCategory category) {
        return category == null ? null : category.getId();
    }

    private static String nameOf(WorldNotesFolder folder) {
        return folder.getName() == null || folder.getName().isBlank() ? UNNAMED_FOLDER : folder.getName();
    }

    private static boolean hasAncestorIn(WorldNotesFolder folder, Set<Long> folderIds) {
        for (WorldNotesFolder current = folder; current != null; current = current.getParentFolder()) {
            if (folderIds.contains(current.getId())) {
                return true;
            }
        }
        return false;
    }

    private WorldNotesFolder findOwnFolder(Long id, AppUser user) {
        return folderGateway.findByIdAndUser(id, user)
                .orElseThrow(() -> new NotFoundException(folderGateway.entityName(), id));
    }

    private WorldNotesNote findOwnFreeNote(Long id, AppUser user) {
        final WorldNotesNote note = noteGateway.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new NotFoundException(noteGateway.entityName(), id));
        if (note.getKind() != NoteKind.FREE) {
            throw new IllegalArgumentException(ENTITY_NOTE_MESSAGE);
        }
        return note;
    }

    private NotesTrashItem findOwnItem(Long id, AppUser user) {
        return trashGateway.findByIdAndUser(id, user)
                .filter(item -> item.getDeletedAt().isAfter(oldestKeptDeletion()))
                .orElseThrow(() -> new NotFoundException(ENTRY_NAME, id));
    }
}
