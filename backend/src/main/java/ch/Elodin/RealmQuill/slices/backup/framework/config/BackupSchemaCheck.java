package ch.Elodin.RealmQuill.slices.backup.framework.config;

import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupReference;
import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupSchema;
import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupTable;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * Compares the backup tables with the database at start. A new table with an owner column or a new foreign key
 * that the backup does not know would make backups incomplete or break references after an import.
 * The check only warns: the application works without the backup.
 */
@Component
public class BackupSchemaCheck implements ApplicationRunner {

    private static final Logger LOG = LoggerFactory.getLogger(BackupSchemaCheck.class);
    private static final String OWNER_COLUMN = "owner_id";

    private final BackupSchema schema;
    private final JdbcTemplate jdbc;

    public BackupSchemaCheck(BackupSchema schema, JdbcTemplate jdbc) {
        this.schema = schema;
        this.jdbc = jdbc;
    }

    @Override
    public void run(ApplicationArguments arguments) {
        final List<String> gaps = Stream.concat(missingTables().stream(), missingReferences().stream()).toList();
        if (gaps.isEmpty()) {
            LOG.info("Backup covers all {} tables with user data", schema.tables().size());
        } else {
            gaps.forEach(gap -> LOG.warn("Backup incomplete: {} (see BackupTables)", gap));
        }
    }

    private List<String> missingTables() {
        return jdbc.queryForList("SELECT TABLE_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() "
                        + "AND COLUMN_NAME = ? AND TABLE_NAME NOT LIKE 'zz\\_%'", String.class, OWNER_COLUMN).stream()
                .filter(table -> !schema.contains(table) && !BackupTables.EXCLUDED.contains(table))
                .map(table -> "table " + table + " has an owner column but is not in the backup")
                .toList();
    }

    private List<String> missingReferences() {
        return schema.tables().stream().flatMap(table -> declaredForeignKeys(table.name()).stream()
                .filter(foreignKey -> schema.contains(foreignKey.table()) && !covered(table).contains(foreignKey.column()))
                .map(foreignKey -> table.name() + "." + foreignKey.column() + " references " + foreignKey.table()
                        + " but is not a backup reference"))
                .toList();
    }

    private List<BackupReference> declaredForeignKeys(String table) {
        return jdbc.query("SELECT COLUMN_NAME, REFERENCED_TABLE_NAME FROM information_schema.KEY_COLUMN_USAGE "
                        + "WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND REFERENCED_TABLE_NAME IS NOT NULL",
                (row, number) -> new BackupReference(row.getString(1), row.getString(2)), table);
    }

    private static Set<String> covered(BackupTable table) {
        return Stream.concat(table.allReferences().stream().map(BackupReference::column),
                        table.subject() == null ? Stream.empty() : Stream.of(table.subject().column()))
                .collect(Collectors.toSet());
    }
}
