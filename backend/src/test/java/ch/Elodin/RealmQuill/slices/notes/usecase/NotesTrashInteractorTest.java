package ch.Elodin.RealmQuill.slices.notes.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import ch.Elodin.RealmQuill.slices.notes.adapter.json.JacksonTrashPayloadCodec;
import ch.Elodin.RealmQuill.slices.notes.entity.NoteKind;
import ch.Elodin.RealmQuill.slices.notes.entity.NotesTrashItem;
import ch.Elodin.RealmQuill.slices.notes.entity.TrashItemType;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesFolder;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesNote;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.trash.RestoredItemDTO;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.trash.TrashRequestDTO;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class NotesTrashInteractorTest {

    private static final Instant NOW = Instant.parse("2026-11-27T12:00:00Z");
    private static final Duration RETENTION = Duration.ofHours(24);

    private final NotesTrashGateway trashGateway = mock(NotesTrashGateway.class);
    private final WorldNotesFolderGateway folderGateway = mock(WorldNotesFolderGateway.class);
    private final WorldNotesNoteGateway noteGateway = mock(WorldNotesNoteGateway.class);
    private final WorldNotesCategoryGateway categoryGateway = mock(WorldNotesCategoryGateway.class);
    private final CurrentUserGateway currentUserGateway = mock(CurrentUserGateway.class);
    private final NotesBootstrapInteractor bootstrapInteractor = mock(NotesBootstrapInteractor.class);
    private final AppUser user = new AppUser();
    private final List<Object> saved = new ArrayList<>();

    private NotesTrashInteractor interactor;
    private WorldNotesFolder root;
    private WorldNotesFolder campaign;
    private WorldNotesFolder chapter;
    private WorldNotesNote chapterNote;

    @BeforeEach
    void setUp() {
        user.setId(7L);
        when(currentUserGateway.currentUser()).thenReturn(user);
        when(trashGateway.save(any())).thenAnswer(call -> call.getArgument(0));
        when(folderGateway.save(any())).thenAnswer(call -> withId(call.getArgument(0)));
        when(noteGateway.save(any())).thenAnswer(call -> withId(call.getArgument(0)));
        interactor = new NotesTrashInteractor(trashGateway, new JacksonTrashPayloadCodec(new ObjectMapper()),
                folderGateway, noteGateway, categoryGateway, currentUserGateway, bootstrapInteractor,
                Clock.fixed(NOW, ZoneOffset.UTC), RETENTION);

        root = folder(1L, "Root", null);
        campaign = folder(2L, "Kampagne", root);
        chapter = folder(3L, "Kapitel 1", campaign);
        chapterNote = note(10L, "Szene", chapter);
        note(11L, "Plan", campaign);
    }

    @Test
    void folderGoesWithItsContentIntoOneEntry() {
        final int moved = interactor.moveToTrash(new TrashRequestDTO(List.of(2L, 3L), List.of(10L)));

        assertEquals(1, moved);
        final NotesTrashItem item = savedItem();
        assertEquals(TrashItemType.FOLDER, item.getItemType());
        assertEquals("Kampagne", item.getTitle());
        assertEquals(2, item.getNoteCount());
        assertEquals(1L, item.getParentFolderId());
        assertTrue(item.getPayload().contains("Kapitel 1") && item.getPayload().contains("Szene"));
        verify(folderGateway).delete(campaign);
        verify(folderGateway).delete(chapter);
        verify(noteGateway, never()).delete(chapterNote);
    }

    @Test
    void singleNoteGetsOwnEntry() {
        interactor.moveToTrash(new TrashRequestDTO(null, List.of(10L)));

        final NotesTrashItem item = savedItem();
        assertEquals(TrashItemType.NOTE, item.getItemType());
        assertEquals(3L, item.getParentFolderId());
        assertEquals(NOW, item.getDeletedAt());
        verify(noteGateway).delete(chapterNote);
    }

    @Test
    void rootFolderAndEntityNoteAreRefused() {
        assertThrows(IllegalArgumentException.class, () -> interactor.moveToTrash(new TrashRequestDTO(List.of(1L), null)));
        chapterNote.setKind(NoteKind.ENTITY);
        assertThrows(IllegalArgumentException.class, () -> interactor.moveToTrash(new TrashRequestDTO(null, List.of(10L))));
        verify(trashGateway, never()).save(any());
    }

    @Test
    void restoreGoesToRootWhenFormerFolderIsGone() {
        interactor.moveToTrash(new TrashRequestDTO(List.of(2L), null));
        final NotesTrashItem item = savedItem();
        when(trashGateway.findByIdAndUser(5L, user)).thenReturn(Optional.of(item));
        when(folderGateway.findByIdAndUser(1L, user)).thenReturn(Optional.empty());
        final WorldNotesFolder newRoot = folder(99L, "Neu", null);
        when(bootstrapInteractor.ensureRootFolder(user)).thenReturn(newRoot);

        final RestoredItemDTO restored = interactor.restore(5L);

        assertEquals(TrashItemType.FOLDER, restored.itemType());
        assertEquals(99L, restored.folderId());
        final ArgumentCaptor<WorldNotesNote> notes = ArgumentCaptor.forClass(WorldNotesNote.class);
        verify(noteGateway, org.mockito.Mockito.times(2)).save(notes.capture());
        assertEquals(List.of("Plan", "Szene"), notes.getAllValues().stream().map(WorldNotesNote::getTitle).toList());
        assertTrue(notes.getAllValues().stream().allMatch(note -> note.getKind() == NoteKind.FREE));
        verify(trashGateway).delete(item);
    }

    @Test
    void expiredEntryCannotBeRestored() {
        final NotesTrashItem old = new NotesTrashItem(user, TrashItemType.NOTE, "Alt", 1, null, "{}",
                NOW.minus(RETENTION).minusSeconds(1));
        when(trashGateway.findByIdAndUser(5L, user)).thenReturn(Optional.of(old));

        assertThrows(NotFoundException.class, () -> interactor.restore(5L));
    }

    @Test
    void purgeDeletesEverythingOlderThanRetention() {
        interactor.purgeExpired();
        verify(trashGateway).deleteDeletedBefore(NOW.minus(RETENTION));
    }

    private NotesTrashItem savedItem() {
        final ArgumentCaptor<NotesTrashItem> captor = ArgumentCaptor.forClass(NotesTrashItem.class);
        verify(trashGateway).save(captor.capture());
        return captor.getValue();
    }

    private WorldNotesFolder folder(Long id, String name, WorldNotesFolder parent) {
        final WorldNotesFolder folder = new WorldNotesFolder();
        folder.setId(id);
        folder.setName(name);
        folder.setUser(user);
        folder.setParentFolder(parent);
        if (parent != null) {
            parent.getChildren().add(folder);
            when(folderGateway.findByParentFolder(parent)).thenReturn(parent.getChildren());
        }
        when(folderGateway.findByParentFolder(folder)).thenReturn(folder.getChildren());
        when(folderGateway.findByIdAndUser(id, user)).thenReturn(Optional.of(folder));
        return folder;
    }

    private WorldNotesNote note(Long id, String title, WorldNotesFolder folder) {
        final WorldNotesNote note = new WorldNotesNote();
        note.setId(id);
        note.setTitle(title);
        note.setContent("Text " + title);
        note.setUser(user);
        note.setFolder(folder);
        folder.getNotes().add(note);
        when(noteGateway.findByIdAndUserId(id, 7L)).thenReturn(Optional.of(note));
        return note;
    }

    private <T extends ch.Elodin.RealmQuill.core.entity.BaseEntity> T withId(T entity) {
        saved.add(entity);
        entity.setId(100L + saved.size());
        return entity;
    }
}
