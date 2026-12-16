package ch.Elodin.RealmQuill.slices.backup.usecase;

import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupPart;
import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupPreview;
import static org.junit.jupiter.api.Assertions.assertTrue;
import ch.Elodin.RealmQuill.core.usecase.image.ImageStorage;
import ch.Elodin.RealmQuill.core.usecase.image.ImageType;
import ch.Elodin.RealmQuill.core.usecase.image.StoredImage;
import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupArchive;
import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupImportResult;
import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupSchema;
import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupTable;

import org.junit.jupiter.api.Test;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class BackupImportInteractorTest {

    private static final long TARGET_USER = 7;
    private static final long OTHER_USER = 99;
    private static final String NEW_IMAGE_KEY = "new-key";

    // note <- world (optional), clan -> world (required) and -> marker (optional, marker comes later),
    // marker -> clan (required), conflict without own key, gallery with subject and image.
    private final BackupSchema schema = new BackupSchema(List.of(
            BackupTable.owned("note", "id", "owner_id").matchBy("name"),
            BackupTable.owned("world", "id", "owner_id").refs("note_id", "note"),
            BackupTable.owned("clan", "id", "owner_id").refs("parent_id", "world", "clan_id", "marker"),
            BackupTable.owned("marker", "id", "owner_id").refs("clan_id", "clan"),
            BackupTable.owned("conflict", null, "owner_id").refs("source_id", "clan", "target_id", "clan"),
            BackupTable.owned("gallery", "id", "owner_id")
                    .subject("subject_id", "subject", Map.of("CLAN_CREST", "clan"))
                    .image("image_key")));
    private final FakeBackupStore store = new FakeBackupStore();
    private final ImageStorage imageStorage = mock(ImageStorage.class);
    private final BackupImportInteractor interactor = new BackupImportInteractor(schema, store, imageStorage, new InMemoryBackupFiles(), "world");

    BackupImportInteractorTest() {
        store.required.put("clan", Set.of("parent_id"));
        store.required.put("marker", Set.of("clan_id"));
        store.required.put("conflict", Set.of("source_id", "target_id"));
        when(imageStorage.store(any())).thenReturn(NEW_IMAGE_KEY);
    }

    @Test
    void newKeysAndOwner_referencesFollowTheNewKeys_evenForwardOnes() {
        final BackupImportResult result = interactor.importInto(archive(Map.of(
                "note", List.of(row("id", 1, "owner_id", OTHER_USER, "name", "Notiz")),
                "world", List.of(row("id", 5, "note_id", 1)),
                "clan", List.of(row("id", 3, "parent_id", 5, "clan_id", 8), row("id", 4, "parent_id", 5)),
                "marker", List.of(row("id", 8, "clan_id", 3)),
                "conflict", List.of(row("source_id", 3, "target_id", 4)))), TARGET_USER);

        final Map<String, Object> world = store.rows("world").getFirst();
        final Map<String, Object> clan = store.rows("clan").getFirst();
        final Map<String, Object> marker = store.rows("marker").getFirst();
        assertEquals(TARGET_USER, store.rows("note").getFirst().get("owner_id"), "the archive cannot choose the owner");
        assertEquals(store.rows("note").getFirst().get("id"), world.get("note_id"));
        assertEquals(world.get("id"), clan.get("parent_id"));
        assertEquals(marker.get("id"), clan.get("clan_id"), "optional forward reference filled in at the end");
        assertEquals(clan.get("id"), marker.get("clan_id"));
        assertEquals(List.of(clan.get("id"), store.rows("clan").get(1).get("id")),
                List.of(store.rows("conflict").getFirst().get("source_id"), store.rows("conflict").getFirst().get("target_id")));
        assertEquals(0, result.skippedRows());
        assertEquals(2, result.rowsPerTable().get("clan"));
    }

    @Test
    void rowWithMissingRequiredTarget_isSkipped_missingOptionalTargetBecomesNull() {
        final BackupImportResult result = interactor.importInto(archive(Map.of(
                "world", List.of(row("id", 5, "note_id", 404)),
                "marker", List.of(row("id", 8, "clan_id", 404)))), TARGET_USER);

        assertEquals(1, result.skippedRows());
        assertEquals(null, store.rows("world").getFirst().get("note_id"));
        assertFalse(store.tables.containsKey("marker"));
    }

    @Test
    void matchingStartData_isOverwrittenInsteadOfAddedTwice() {
        store.add("note", row("id", 50, "owner_id", TARGET_USER, "name", "Willkommen", "page", "alt"));

        interactor.importInto(archive(Map.of("note", List.of(row("id", 1, "name", "Willkommen", "page", "neu")))), TARGET_USER);

        assertEquals(1, store.rows("note").size());
        assertEquals("neu", store.rows("note").getFirst().get("page"));
    }

    @Test
    void galleryImage_getsANewImageKey_andItsSubjectFollowsTheClan_withoutImageTheRowIsSkipped() {
        final StoredImage image = new StoredImage(new byte[] {1}, ImageType.PNG);
        final BackupImportResult result = interactor.importInto(new BackupArchive(BackupArchive.FORMAT_VERSION, "now", Map.of(
                "world", List.of(row("id", 5)),
                "clan", List.of(row("id", 3, "parent_id", 5)),
                "gallery", List.of(row("id", 1, "subject", "CLAN_CREST", "subject_id", 3, "image_key", "old"),
                        row("id", 2, "subject", "MONSTER", "subject_id", 77, "image_key", "lost"))),
                Map.of("old", image), Map.of()), TARGET_USER);

        final Map<String, Object> gallery = store.rows("gallery").getFirst();
        assertEquals(NEW_IMAGE_KEY, gallery.get("image_key"));
        assertEquals(store.rows("clan").getFirst().get("id"), gallery.get("subject_id"));
        assertEquals(1, result.images());
        assertEquals(1, result.skippedRows());
    }

    @Test
    void unknownColumnsOfTheArchive_areIgnored() {
        interactor.importInto(archive(Map.of("world", List.of(row("id", 5, "`; DROP TABLE world; --", 1)))), TARGET_USER);

        assertEquals(Set.of("id", "owner_id", "note_id"), store.rows("world").getFirst().keySet());
    }

    @Test
    void anAccountWithWorldsGetsTheWorldsOfTheFileInAddition() {
        store.add("world", row("id", 1, "owner_id", TARGET_USER));

        interactor.importInto(archive(Map.of("world", List.of(row("id", 5)))), TARGET_USER);

        assertEquals(2, store.rows("world").size());
    }

    @Test
    void onlyTheChosenParts_referencesToOtherPartsStayEmpty_requiredOnesSkipTheRow() {
        final BackupImportInteractor parted = new BackupImportInteractor(new BackupSchema(schema.tables(),
                Map.of("note", BackupPart.NOTES, "world", BackupPart.WORLDS, "clan", BackupPart.WORLDS)),
                store, imageStorage, new InMemoryBackupFiles(), "world");

        final BackupImportResult result = parted.importInto(archive(Map.of(
                "note", List.of(row("id", 1, "name", "Notiz")),
                "world", List.of(row("id", 5, "note_id", 1)))), TARGET_USER, Set.of(BackupPart.WORLDS));

        assertTrue(store.rows("note").isEmpty());
        assertNull(store.rows("world").getFirst().get("note_id"));
        assertEquals(Map.of("world", 1), result.rowsPerTable());
        assertThrows(IllegalArgumentException.class, () -> parted.importInto(archive(Map.of()), TARGET_USER, Set.of()));
    }

    @Test
    void thePreviewCountsPerPart_namesTheUsedParts_andWorldsWithTheSameName() {
        store.add("world", row("id", 1, "owner_id", TARGET_USER, "name", "Elodin"));
        final BackupImportInteractor parted = new BackupImportInteractor(new BackupSchema(schema.tables(),
                Map.of("note", BackupPart.NOTES, "world", BackupPart.WORLDS, "clan", BackupPart.NPCS)),
                store, imageStorage, new InMemoryBackupFiles(), "world", "name");

        final BackupPreview preview = parted.preview(archive(Map.of(
                "world", List.of(row("id", 5, "name", "elodin"), row("id", 6, "name", "Neu")),
                "clan", List.of(row("id", 3, "parent_id", 5)))), TARGET_USER);

        assertEquals(List.of(BackupPart.WORLDS, BackupPart.NPCS), preview.parts().stream().map(BackupPreview.Part::part).toList());
        assertEquals(2, preview.parts().getFirst().rows());
        assertEquals(List.of(BackupPart.NOTES), preview.parts().getFirst().uses());
        assertEquals(1, preview.existingWorlds());
        assertEquals(List.of("elodin"), preview.sameNameWorlds());
        assertTrue(store.rows("clan").isEmpty());
    }

    @Test
    void newerFormat_isRefused() {
        final BackupArchive future = new BackupArchive(BackupArchive.FORMAT_VERSION + 1, "now", Map.of(), Map.of(), Map.of());
        assertThrows(IllegalArgumentException.class, () -> interactor.importInto(future, OTHER_USER));
    }

    @Test
    void referenceToASharedRow_keepsItsKey_ownRowsFollow_foreignRowsBecomeNull() {
        final BackupSchema positions = new BackupSchema(List.of(
                BackupTable.owned("world", "id", "owner_id"),
                BackupTable.owned("position", "id", "owner_id").matchBy("name"),
                BackupTable.owned("relation", "id", "owner_id").refsWithSharedRows("target_id", "position")));
        store.add("position", row("id", 10, "owner_id", null, "name", "Wirt"));
        store.add("position", row("id", 30, "owner_id", OTHER_USER, "name", "Fährmann"));

        new BackupImportInteractor(positions, store, imageStorage, new InMemoryBackupFiles(), "world").importInto(archive(Map.of(
                "position", List.of(row("id", 20, "name", "Fischer")),
                "relation", List.of(row("id", 1, "target_id", 10), row("id", 2, "target_id", 20), row("id", 3, "target_id", 30)))),
                TARGET_USER);

        final Object fisher = store.rows("position").get(2).get("id");
        assertEquals(List.of(10, fisher), List.of(store.rows("relation").get(0).get("target_id"),
                store.rows("relation").get(1).get("target_id")), "shared row keeps its key, own row gets the new key");
        assertNull(store.rows("relation").get(2).get("target_id"), "own position of another user is not taken over");
    }

    private static BackupArchive archive(Map<String, List<Map<String, Object>>> rows) {
        return new BackupArchive(BackupArchive.FORMAT_VERSION, "now", rows, Map.of(), Map.of());
    }

    private static Map<String, Object> row(Object... keyValuePairs) {
        final Map<String, Object> row = new HashMap<>();
        for (int index = 0; index < keyValuePairs.length; index += 2) {
            row.put((String) keyValuePairs[index], keyValuePairs[index + 1]);
        }
        return row;
    }
}
