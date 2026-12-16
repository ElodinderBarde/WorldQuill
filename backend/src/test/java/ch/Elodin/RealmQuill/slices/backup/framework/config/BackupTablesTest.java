package ch.Elodin.RealmQuill.slices.backup.framework.config;

import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupSchema;
import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupTable;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Map;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;

/** The real table list: the Map Maker tables are in the backup, and the import finds an order. */
class BackupTablesTest {

    private final BackupSchema schema = BackupTables.schema(new ObjectMapper());

    @Test
    void everyTableBelongsToOnePartOfTheImportChoice() {
        assertThat(schema.tables()).allSatisfy(table -> assertThat(schema.partOf(table.name())).as(table.name()).isPresent());
        assertThat(BackupTables.PART_TABLES.values().stream().flatMap(List::stream).filter(name -> !schema.contains(name))).isEmpty();
    }

    @Test
    void theMapMakerTablesAreInTheBackup() {
        assertThat(BackupTables.EXCLUDED).doesNotContain("drawn_map", "map_asset", "settlement_rule");
        assertThat(schema.contains("drawn_map")).isTrue();
        assertThat(schema.contains("map_asset_revision")).isTrue();
        assertThat(schema.contains("drawn_map_render_layer")).isFalse();
    }

    @Test
    void mapsComeAfterTheirAssets_andRulesAfterTheFactions() {
        final Map<String, Set<String>> required = Map.of(
                "map_asset_revision", Set.of("asset_id", "file_key"),
                "drawn_map_publication_link", Set.of("map_id"));

        final List<String> order = schema.importOrder(required).stream().map(BackupTable::name).toList();

        assertThat(order.indexOf("drawn_map")).isGreaterThan(order.indexOf("map_asset"));
        assertThat(order.indexOf("map_asset_revision")).isGreaterThan(order.indexOf("map_asset"));
        assertThat(order.indexOf("settlement_rule")).isGreaterThan(order.indexOf("faction"));
    }
}
