package ch.Elodin.RealmQuill.core.usecase.official;

import ch.Elodin.RealmQuill.core.usecase.official.OfficialCatalogSync.SyncResult;
import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;

class OfficialCatalogSyncTest {

    /** Row of a fake table: key, hash and content. */
    private static final class Row {
        private String key;
        private String hash;
        private String content;
    }

    /** In-memory table that records every write and every retired row. */
    private static final class FakeCatalog implements OfficialCatalog<String, Row> {
        private final Map<String, Row> rows = new HashMap<>();
        private final List<String> written = new ArrayList<>();
        private final List<String> retired = new ArrayList<>();

        void store(String key, String hash, String content) {
            final Row row = new Row();
            row.key = key;
            row.hash = hash;
            row.content = content;
            rows.put(key, row);
        }

        @Override
        public List<Row> stored() {
            return List.copyOf(rows.values());
        }

        @Override
        public String keyOf(Row row) {
            return row.key;
        }

        @Override
        public String hashOf(Row row) {
            return row.hash;
        }

        @Override
        public Row create() {
            return new Row();
        }

        @Override
        public void write(OfficialEntry<String> entry, Row row) {
            row.key = entry.key();
            row.hash = entry.contentHash();
            row.content = entry.content();
            rows.put(row.key, row);
            written.add(row.key);
        }

        @Override
        public void retire(Row row) {
            retired.add(row.key);
        }
    }

    private final OfficialCatalogSync sync = new OfficialCatalogSync();

    @Test
    void newChangedUnchangedAndMissingEntries() {
        final FakeCatalog catalog = new FakeCatalog();
        catalog.store("aboleth", "h1", "Aboleth");
        catalog.store("goblin", "old", "Goblin alt");
        catalog.store("tarrasque", "h3", "Tarrasque");

        final SyncResult result = sync.synchronize(List.of(
                new OfficialEntry<>("aboleth", "h1", "Aboleth"),
                new OfficialEntry<>("goblin", "new", "Goblin neu"),
                new OfficialEntry<>("kobold", "h4", "Kobold")), catalog);

        assertEquals(new SyncResult(1, 1, 1), result);
        assertEquals(List.of("goblin", "kobold"), catalog.written);
        assertEquals(List.of("tarrasque"), catalog.retired);
        assertEquals("Goblin neu", catalog.rows.get("goblin").content);
    }

    @Test
    void secondRunWithTheSameFile_writesNothing() {
        final FakeCatalog catalog = new FakeCatalog();
        final List<OfficialEntry<String>> file = List.of(new OfficialEntry<>("aboleth", "h1", "Aboleth"));
        sync.synchronize(file, catalog);
        catalog.written.clear();

        assertEquals(new SyncResult(0, 0, 0), sync.synchronize(file, catalog));
        assertEquals(List.of(), catalog.written);
    }
}
