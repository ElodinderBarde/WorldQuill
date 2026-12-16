package ch.Elodin.RealmQuill.slices.npc.usecase;

import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Firstname;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.response.HouseholdDTO;
import ch.Elodin.RealmQuill.slices.world.entity.MapMarker;

import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

/** The residents of a dwelling are the NPCs with its marker as home. */
class NpcHouseholdQueryTest {

    private static MapMarker home(int id, String label) {
        final MapMarker marker = new MapMarker();
        marker.setId(id);
        marker.setLabel(label);
        return marker;
    }

    private static Npc resident(int id, String firstname, MapMarker home) {
        final Npc npc = new Npc();
        npc.setNpc_ID(id);
        final Firstname name = new Firstname();
        name.setFirstname(firstname);
        npc.setFirstname(name);
        npc.setHomeMarker(home);
        return npc;
    }

    @Test
    void residentsAreGroupedByTheirHome() {
        final NpcGateway npcs = mock(NpcGateway.class);
        final MapMarker mill = home(4, "Wohnhaus Familie Zell");
        final MapMarker forge = home(5, "Wohnhaus Familie Amsel");
        when(npcs.findWithHome()).thenReturn(List.of(resident(1, "Ida", mill), resident(2, "Bo", forge), resident(3, "Kai", mill)));

        final List<HouseholdDTO> households = new NpcHouseholdQuery(npcs).households();

        assertEquals(List.of("Wohnhaus Familie Amsel", "Wohnhaus Familie Zell"), households.stream().map(HouseholdDTO::label).toList());
        assertEquals(List.of("Ida", "Kai"), households.get(1).residents().stream().map(HouseholdDTO.Resident::name).toList());
        assertNull(households.get(1).locationId());
    }
}
