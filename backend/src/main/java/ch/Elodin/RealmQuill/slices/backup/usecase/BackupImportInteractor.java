package ch.Elodin.RealmQuill.slices.backup.usecase;

import ch.Elodin.RealmQuill.core.usecase.image.ImageStorage;
import ch.Elodin.RealmQuill.core.usecase.image.StoredImage;
import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupArchive;
import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupImportResult;
import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupReference;
import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupSchema;
import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupTable;

import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * Writes a backup into an account without worlds. Every row gets a new key; references follow the new keys.
 * The owner of every row is the target user, whatever the archive says. Rows of tables with match columns
 * (start data such as the notes root folder) overwrite the existing row instead of adding a second one.
 */
public class BackupImportInteractor {

    private final BackupSchema schema;
    private final BackupStore store;
    private final ImageStorage imageStorage;
    private final String worldTable;

    /** @param worldTable table whose rows count as worlds; the import needs an account without them */
    public BackupImportInteractor(BackupSchema schema, BackupStore store, ImageStorage imageStorage, String worldTable) {
        this.schema = schema;
        this.store = store;
        this.imageStorage = imageStorage;
        this.worldTable = worldTable;
    }

    // One transaction: a failed import leaves no half account behind (images in a file storage stay, unused).
    @Transactional
    public BackupImportResult importInto(BackupArchive archive, long ownerId) {
        if (archive.formatVersion() > BackupArchive.FORMAT_VERSION || archive.formatVersion() < 1) {
            throw new IllegalArgumentException("Unbekannte Version der Sicherung: " + archive.formatVersion());
        }
        if (store.countOwned(schema.table(worldTable).orElseThrow(), ownerId) > 0) {
            throw new BackupNotPossibleException("Import nur in ein Konto ohne Welten. Lege dafür ein neues Konto an.");
        }
        return new Run(archive, ownerId).execute();
    }

    /** State of one import. */
    private final class Run {

        private final BackupArchive archive;
        private final long ownerId;
        private final IdMap ids = new IdMap();
        private final List<OpenReference> openReferences = new ArrayList<>();
        private final Map<String, Integer> rowsPerTable = new LinkedHashMap<>();
        private final Map<String, Boolean> sharedRows = new HashMap<>();
        private int images;
        private int skippedRows;

        private Run(BackupArchive archive, long ownerId) {
            this.archive = archive;
            this.ownerId = ownerId;
        }

        private BackupImportResult execute() {
            final Map<String, Set<String>> required = schema.tables().stream()
                    .collect(Collectors.toMap(BackupTable::name, table -> store.requiredColumns(table.name())));
            schema.importOrder(required).forEach(table -> importTable(table, required.get(table.name())));
            openReferences.forEach(this::resolve);
            return new BackupImportResult(rowsPerTable, images, skippedRows);
        }

        private void importTable(BackupTable table, Set<String> required) {
            final Set<String> columns = store.columns(table.name());
            archive.rowsOf(table.name()).forEach(row -> {
                if (importRow(table, columns, required, row)) {
                    rowsPerTable.merge(table.name(), 1, Integer::sum);
                } else {
                    ++skippedRows;
                }
            });
        }

        /** @return false when the row was skipped: a required reference or its image is missing in the archive */
        private boolean importRow(BackupTable table, Set<String> columns, Set<String> required, Map<String, Object> row) {
            final Map<String, Object> values = plainValues(table, columns, row);
            final List<BackupReference> open = new ArrayList<>();
            for (final BackupReference reference : referencesOf(table, row)) {
                final Object oldKey = row.get(reference.column());
                final Optional<Object> newKey = oldKey == null ? Optional.empty() : newKey(reference, oldKey);
                if (oldKey != null && newKey.isEmpty() && required.contains(reference.column())) {
                    return false;
                }
                values.put(reference.column(), newKey.orElse(null));
                if (oldKey != null && newKey.isEmpty()) {
                    open.add(reference);
                }
            }
            if (table.imageKeyColumn() != null && !copyImage(table, row, values)) {
                return false;
            }
            final Object key = write(table, values);
            if (table.hasKey()) {
                ids.put(table.name(), row.get(table.keyColumn()), key);
                open.forEach(reference -> openReferences.add(new OpenReference(table, key, reference, row.get(reference.column()))));
            }
            return true;
        }

        /** A row of the archive has a new key in ids; a shared row (not in the archive) keeps its key. */
        private Optional<Object> newKey(BackupReference reference, Object oldKey) {
            final Optional<Object> imported = ids.find(reference.table(), oldKey);
            if (imported.isPresent() || !reference.sharedRows()) {
                return imported;
            }
            final boolean shared = sharedRows.computeIfAbsent(reference.table() + ":" + oldKey, cacheKey ->
                    schema.table(reference.table()).map(target -> store.isSharedRow(target, oldKey)).orElse(false));
            return shared ? Optional.of(oldKey) : Optional.empty();
        }

        // Only known columns: the names of the archive become column names of the SQL statement.
        private Map<String, Object> plainValues(BackupTable table, Set<String> columns, Map<String, Object> row) {
            final Map<String, Object> values = new LinkedHashMap<>();
            row.forEach((column, value) -> {
                if (columns.contains(column) && !column.equals(table.keyColumn()) && !table.omittedColumns().contains(column)) {
                    values.put(column, value);
                }
            });
            if (table.isOwned()) {
                values.put(table.ownerColumn(), ownerId);
            }
            return values;
        }

        private List<BackupReference> referencesOf(BackupTable table, Map<String, Object> row) {
            final Stream<BackupReference> subject = table.subject() == null ? Stream.empty()
                    : table.subject().tableFor(row.get(table.subject().typeColumn()))
                            .map(target -> new BackupReference(table.subject().column(), target)).stream();
            return Stream.concat(table.allReferences().stream(), subject).toList();
        }

        private boolean copyImage(BackupTable table, Map<String, Object> row, Map<String, Object> values) {
            final Object oldKey = row.get(table.imageKeyColumn());
            final StoredImage image = oldKey == null ? null : archive.images().get(String.valueOf(oldKey));
            if (image == null) {
                return false;
            }
            values.put(table.imageKeyColumn(), imageStorage.store(image));
            ++images;
            return true;
        }

        private Object write(BackupTable table, Map<String, Object> values) {
            final Optional<Object> existing = table.matchColumns().isEmpty() ? Optional.empty()
                    : store.findMatch(table, ownerId, table.matchColumns().stream()
                            .collect(LinkedHashMap::new, (match, column) -> match.put(column, values.get(column)), Map::putAll));
            if (existing.isPresent()) {
                store.update(table, existing.get(), values);
                return existing.get();
            }
            return store.insert(table, values);
        }

        private void resolve(OpenReference open) {
            ids.find(open.reference().table(), open.oldTarget())
                    .ifPresent(newTarget -> store.update(open.table(), open.key(), Map.of(open.reference().column(), newTarget)));
        }
    }

    /** Optional reference whose target row came later in the import; filled in at the end. */
    private record OpenReference(BackupTable table, Object key, BackupReference reference, Object oldTarget) {
    }
}
