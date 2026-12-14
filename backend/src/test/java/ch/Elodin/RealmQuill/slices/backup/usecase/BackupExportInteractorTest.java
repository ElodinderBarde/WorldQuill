package ch.Elodin.RealmQuill.slices.backup.usecase;

import ch.Elodin.RealmQuill.core.usecase.image.ImageStorage;
import ch.Elodin.RealmQuill.core.usecase.image.ImageType;
import ch.Elodin.RealmQuill.core.usecase.image.StoredImage;
import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupArchive;
import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupSchema;
import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupTable;

import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class BackupExportInteractorTest {

    private static final long USER = 7;
    private static final long OTHER_USER = 8;

    private final BackupSchema schema = new BackupSchema(List.of(
            BackupTable.owned(NotesMarkdown.NOTE_TABLE, "id", "owner_id").omit("legacy"),
            BackupTable.dependent("link", "id", "note_id", NotesMarkdown.NOTE_TABLE),
            BackupTable.owned("gallery", "id", "owner_id").image("image_key")));
    private final FakeBackupStore store = new FakeBackupStore();
    private final ImageStorage imageStorage = mock(ImageStorage.class);
    private final BackupExportInteractor interactor = new BackupExportInteractor(schema, store, imageStorage, new InMemoryBackupFiles(),
            new NotesMarkdown(), Clock.fixed(Instant.parse("2026-12-03T12:00:00Z"), ZoneOffset.UTC));

    @Test
    void exportsOnlyTheRowsOfTheUser_withoutOwnerAndOmittedColumns_andTheLinksOfItsNotes() {
        store.add(NotesMarkdown.NOTE_TABLE, Map.of("id", 1, "owner_id", USER, "title", "Nullstadt", "legacy", 5));
        store.add(NotesMarkdown.NOTE_TABLE, Map.of("id", 2, "owner_id", OTHER_USER, "title", "Fremd"));
        store.add("link", Map.of("id", 10, "note_id", 1));
        store.add("link", Map.of("id", 11, "note_id", 2));

        final BackupArchive archive = interactor.export(USER);

        assertEquals(List.of(Map.of("id", 1, "title", "Nullstadt")), archive.rowsOf(NotesMarkdown.NOTE_TABLE));
        assertEquals(List.of(Map.of("id", 10, "note_id", 1)), archive.rowsOf("link"));
        assertEquals("2026-12-03T12:00:00Z", archive.createdAt());
        assertTrue(archive.markdown().containsKey("notes/Nullstadt.md"));
    }

    @Test
    void includesTheStoredImages_missingImagesAreLeftOut() {
        final StoredImage image = new StoredImage(new byte[] {1}, ImageType.PNG);
        store.add("gallery", Map.of("id", 1, "owner_id", USER, "image_key", "a"));
        store.add("gallery", Map.of("id", 2, "owner_id", USER, "image_key", "gone"));
        when(imageStorage.load("a")).thenReturn(Optional.of(image));
        when(imageStorage.load("gone")).thenReturn(Optional.empty());

        assertEquals(Map.of("a", image), interactor.export(USER).images());
    }
}
