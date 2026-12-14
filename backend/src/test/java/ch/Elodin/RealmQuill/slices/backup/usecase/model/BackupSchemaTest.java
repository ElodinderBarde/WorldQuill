package ch.Elodin.RealmQuill.slices.backup.usecase.model;

import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Map;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class BackupSchemaTest {

    @Test
    void importOrder_putsRequiredTargetsFirst_optionalReferencesMayPointForward() {
        final BackupSchema schema = new BackupSchema(List.of(
                BackupTable.owned("npc", "id", "owner_id").refs("clan_id", "clan", "marker_id", "marker"),
                BackupTable.owned("marker", "id", "owner_id").refs("npc_id", "npc"),
                BackupTable.owned("clan", "id", "owner_id").refs("parent_id", "clan")));

        final List<String> order = schema.importOrder(Map.of("npc", Set.of("clan_id"))).stream().map(BackupTable::name).toList();

        assertEquals(List.of("marker", "clan", "npc"), order);
    }

    @Test
    void requiredCycle_isReported() {
        final BackupSchema schema = new BackupSchema(List.of(
                BackupTable.owned("a", "id", "owner_id").refs("b_id", "b"),
                BackupTable.owned("b", "id", "owner_id").refs("a_id", "a")));

        assertThrows(IllegalStateException.class, () -> schema.importOrder(Map.of("a", Set.of("b_id"), "b", Set.of("a_id"))));
    }

    @Test
    void dependentTable_needsItsParentBefore_andATableHasOwnerOrParent() {
        assertThrows(IllegalArgumentException.class, () -> new BackupSchema(List.of(
                BackupTable.dependent("link", "id", "note_id", "note"),
                BackupTable.owned("note", "id", "owner_id"))));
        assertThrows(IllegalArgumentException.class,
                () -> new BackupTable("x", "id", null, null, List.of(), null, List.of(), null, List.of(), List.of(), List.of(), List.of()));
        assertThrows(IllegalArgumentException.class, () -> BackupTable.owned("x", "id", "owner_id").refs("only_column"));
    }
}
