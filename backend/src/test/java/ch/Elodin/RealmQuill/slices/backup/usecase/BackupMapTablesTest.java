package ch.Elodin.RealmQuill.slices.backup.usecase;

import ch.Elodin.RealmQuill.core.usecase.image.ImageStorage;
import ch.Elodin.RealmQuill.slices.backup.adapter.json.MapDocumentKeys;
import ch.Elodin.RealmQuill.slices.backup.adapter.json.RuleConditionKeys;
import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupArchive;
import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupFile;
import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupImportResult;
import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupSchema;
import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupTable;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.mockito.Mockito.mock;

/** Map Maker tables in the backup: stored files, keys inside JSON columns, keys that are unique over all users. */
class BackupMapTablesTest {

    private static final long USER = 7;
    private static final long TARGET_USER = 9;
    private static final BackupFile PICTURE = new BackupFile(new byte[] {1, 2, 3}, "png");

    private final ObjectMapper json = new ObjectMapper();
    // The map comes before its assets in the list: the JSON column must still wait for them.
    private final BackupSchema schema = new BackupSchema(List.of(
            BackupTable.owned("world", "id", "owner_id"),
            BackupTable.owned("faction", "id", "owner_id"),
            BackupTable.owned("map", "id", "owner_id").files("preview_key").json("doc", new MapDocumentKeys(json, "asset"), "asset"),
            BackupTable.owned("rule", "id", "owner_id").json("doc", new RuleConditionKeys(json, "faction"), "faction"),
            BackupTable.owned("asset", "id", "owner_id").fresh("logical_key", () -> "user-new"),
            BackupTable.dependent("revision", "id", "asset_id", "asset").files("file_key", "thumb_key")));
    private final FakeBackupStore store = new FakeBackupStore();
    private final InMemoryBackupFiles files = new InMemoryBackupFiles();
    private final ImageStorage imageStorage = mock(ImageStorage.class);
    private final BackupImportInteractor importer = new BackupImportInteractor(schema, store, imageStorage, files, "world");

    BackupMapTablesTest() {
        store.required.put("revision", Set.of("asset_id", "file_key"));
    }

    @Test
    void theExportCarriesTheFilesOfTheRows() {
        files.stored.put("a.png", PICTURE);
        store.add("asset", row("id", 1, "owner_id", USER, "logical_key", "user-1"));
        store.add("revision", row("id", 2, "asset_id", 1, "file_key", "a.png", "thumb_key", "lost.png"));

        final BackupArchive archive = new BackupExportInteractor(schema, store, imageStorage, files, new NotesMarkdown(),
                Clock.fixed(Instant.parse("2026-12-14T12:00:00Z"), ZoneOffset.UTC)).export(USER);

        assertEquals(Map.of("a.png", PICTURE), archive.files(), "a missing file stays out");
        assertEquals(BackupArchive.FORMAT_VERSION, archive.formatVersion());
    }

    @Test
    void theImportStoresTheFilesUnderNewKeys_aRowWithoutItsRequiredFileIsSkipped() {
        final BackupImportResult result = importer.importInto(archive(Map.of(
                "asset", List.of(row("id", 1, "logical_key", "user-1")),
                "revision", List.of(row("id", 2, "asset_id", 1, "file_key", "a.png", "thumb_key", "t.bad"),
                        row("id", 3, "asset_id", 1, "file_key", "gone.png"))),
                Map.of("a.png", PICTURE, "t.bad", new BackupFile(new byte[] {9}, "bad"))), TARGET_USER);

        final Map<String, Object> revision = store.rows("revision").getFirst();
        assertEquals(PICTURE, files.stored.get((String) revision.get("file_key")));
        assertNull(revision.get("thumb_key"), "a refused optional file becomes null");
        assertEquals(1, store.rows("revision").size());
        assertEquals(1, result.skippedRows());
        assertEquals("user-new", store.rows("asset").getFirst().get("logical_key"), "logical keys are unique over all users");
    }

    @Test
    void keysInsideTheMapDocumentFollowTheAssets_systemAssetsKeepTheirKey() throws Exception {
        store.add("asset", row("id", 500, "owner_id", null, "logical_key", "system-tree"));
        final String document = json.writeValueAsString(Map.of("layers", List.of(Map.of("elements", List.of(
                Map.of("type", "STAMP", "assetId", 1),
                Map.of("type", "STAMP", "assetId", 500),
                Map.of("type", "AREA", "fill", Map.of("textureAssetId", 1)),
                Map.of("type", "STROKE", "brush", Map.of("assetId", 404)),
                Map.of("type", "PATH", "style", Map.of("cliff", Map.of("assetId", 1))))))));

        importer.importInto(archive(Map.of(
                "map", List.of(row("id", 4, "doc", document, "preview_key", "p.png")),
                "asset", List.of(row("id", 1, "logical_key", "user-1"))), Map.of("p.png", PICTURE)), TARGET_USER);

        final Object ownAsset = store.rows("asset").get(1).get("id");
        assertNotEquals(1, ownAsset);
        final List<?> elements = (List<?>) ((Map<?, ?>) ((List<?>) json.readValue((String) store.rows("map").getFirst().get("doc"),
                Map.class).get("layers")).getFirst()).get("elements");
        assertEquals(((Number) ownAsset).longValue(), ((Number) ((Map<?, ?>) elements.get(0)).get("assetId")).longValue());
        assertEquals(500, ((Map<?, ?>) elements.get(1)).get("assetId"));
        assertEquals(((Number) ownAsset).longValue(),
                ((Number) ((Map<?, ?>) ((Map<?, ?>) elements.get(2)).get("fill")).get("textureAssetId")).longValue());
        assertEquals(404, ((Map<?, ?>) ((Map<?, ?>) elements.get(3)).get("brush")).get("assetId"), "unknown asset keeps its key");
        final Map<?, ?> cliff = (Map<?, ?>) ((Map<?, ?>) ((Map<?, ?>) elements.get(4)).get("style")).get("cliff");
        assertEquals(((Number) ownAsset).longValue(), ((Number) cliff.get("assetId")).longValue());
        assertNotEquals("p.png", store.rows("map").getFirst().get("preview_key"));
    }

    @Test
    void theFactionOfARuleConditionFollowsTheFaction() {
        importer.importInto(archive(Map.of(
                "faction", List.of(row("id", 3)),
                "rule", List.of(row("id", 1, "doc", "[{\"field\":\"FACTION\",\"value\":\"3\"},{\"field\":\"PLACE_KIND\",\"value\":\"CITY\"}]"))),
                Map.of()), TARGET_USER);

        final Object faction = store.rows("faction").getFirst().get("id");
        assertEquals("[{\"field\":\"FACTION\",\"value\":\"" + faction + "\"},{\"field\":\"PLACE_KIND\",\"value\":\"CITY\"}]",
                store.rows("rule").getFirst().get("doc"));
    }

    private static BackupArchive archive(Map<String, List<Map<String, Object>>> rows, Map<String, BackupFile> stored) {
        return new BackupArchive(BackupArchive.FORMAT_VERSION, "now", rows, Map.of(), Map.of(), stored);
    }

    private static Map<String, Object> row(Object... keyValuePairs) {
        final Map<String, Object> row = new HashMap<>();
        for (int index = 0; index < keyValuePairs.length; index += 2) {
            row.put((String) keyValuePairs[index], keyValuePairs[index + 1]);
        }
        return row;
    }
}
