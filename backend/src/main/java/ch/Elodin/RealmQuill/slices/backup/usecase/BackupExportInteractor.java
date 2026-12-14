package ch.Elodin.RealmQuill.slices.backup.usecase;

import ch.Elodin.RealmQuill.core.usecase.image.ImageStorage;
import ch.Elodin.RealmQuill.core.usecase.image.StoredImage;
import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupArchive;
import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupFile;
import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupSchema;
import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupTable;

import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

/**
 * Collects all data of one user for a backup file: rows of every table of the schema, images, files of the Map Maker,
 * notes as Markdown.
 */
public class BackupExportInteractor {

    private final BackupSchema schema;
    private final BackupStore store;
    private final ImageStorage imageStorage;
    private final BackupFiles files;
    private final NotesMarkdown notesMarkdown;
    private final Clock clock;

    public BackupExportInteractor(BackupSchema schema, BackupStore store, ImageStorage imageStorage, BackupFiles files,
                                  NotesMarkdown notesMarkdown, Clock clock) {
        this.schema = schema;
        this.store = store;
        this.imageStorage = imageStorage;
        this.files = files;
        this.notesMarkdown = notesMarkdown;
        this.clock = clock;
    }

    // One read transaction: all tables show the same state.
    @Transactional(readOnly = true)
    public BackupArchive export(long ownerId) {
        final Map<String, List<Map<String, Object>>> rows = new LinkedHashMap<>();
        schema.tables().forEach(table -> rows.put(table.name(), readRows(table, ownerId, rows).stream()
                .map(row -> withoutOwnerAndOmitted(table, row))
                .toList()));
        return new BackupArchive(BackupArchive.FORMAT_VERSION, clock.instant().toString(), rows, images(rows),
                notesMarkdown.render(rows), files(rows));
    }

    private List<Map<String, Object>> readRows(BackupTable table, long ownerId, Map<String, List<Map<String, Object>>> read) {
        if (table.isOwned()) {
            return store.ownedRows(table, ownerId);
        }
        final String parentKey = schema.table(table.parent().table()).orElseThrow().keyColumn();
        final List<Object> parentKeys = read.getOrDefault(table.parent().table(), List.of()).stream()
                .map(row -> row.get(parentKey))
                .filter(Objects::nonNull)
                .toList();
        return parentKeys.isEmpty() ? List.of() : store.rowsWhereIn(table, table.parent().column(), parentKeys);
    }

    private static Map<String, Object> withoutOwnerAndOmitted(BackupTable table, Map<String, Object> row) {
        final Map<String, Object> copy = new LinkedHashMap<>(row);
        if (table.isOwned()) {
            copy.remove(table.ownerColumn());
        }
        table.omittedColumns().forEach(copy::remove);
        return copy;
    }

    private Map<String, StoredImage> images(Map<String, List<Map<String, Object>>> rows) {
        final Map<String, StoredImage> images = new HashMap<>();
        schema.tables().stream()
                .filter(table -> table.imageKeyColumn() != null)
                .flatMap(table -> rows.get(table.name()).stream().map(row -> row.get(table.imageKeyColumn())))
                .filter(Objects::nonNull)
                .map(String::valueOf)
                .forEach(key -> imageStorage.load(key).ifPresent(image -> images.put(key, image)));
        return images;
    }

    /** A missing file (deleted by hand) stays out; the import then treats its row like a row without file. */
    private Map<String, BackupFile> files(Map<String, List<Map<String, Object>>> rows) {
        final Map<String, BackupFile> stored = new HashMap<>();
        schema.tables().forEach(table -> table.fileColumns().forEach(column -> rows.get(table.name()).stream()
                .map(row -> row.get(column))
                .filter(Objects::nonNull)
                .map(String::valueOf)
                .forEach(key -> files.load(key).ifPresent(file -> stored.put(key, file)))));
        return stored;
    }
}
