package ch.Elodin.RealmQuill.slices.npc.usecase;

import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Firstname;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Lastname;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.response.HouseholdDTO;
import ch.Elodin.RealmQuill.slices.world.entity.MapMarker;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/** Dwellings with residents for the shops page (group "Wohnen"): NPCs grouped by their home marker. */
@Service
public class NpcHouseholdQuery {

    private final NpcGateway npcGateway;

    public NpcHouseholdQuery(NpcGateway npcGateway) {
        this.npcGateway = npcGateway;
    }

    @Transactional(readOnly = true)
    public List<HouseholdDTO> households() {
        final Map<MapMarker, List<Npc>> residentsByHome = npcGateway.findWithHome().stream()
                .collect(Collectors.groupingBy(Npc::getHomeMarker, LinkedHashMap::new, Collectors.toList()));
        return residentsByHome.entrySet().stream()
                .map(entry -> toHousehold(entry.getKey(), entry.getValue()))
                .sorted(Comparator.comparing(HouseholdDTO::label, Comparator.nullsLast(String.CASE_INSENSITIVE_ORDER)))
                .toList();
    }

    private static HouseholdDTO toHousehold(MapMarker home, List<Npc> residents) {
        return new HouseholdDTO(home.getId(), home.getLabel(),
                home.getLocation() == null ? null : home.getLocation().getId(),
                residents.stream().map(npc -> new HouseholdDTO.Resident(npc.getNpc_ID(), nameOf(npc))).toList());
    }

    private static String nameOf(Npc npc) {
        return Stream.of(npc.getFirstname() == null ? null : npc.getFirstname().getFirstname(),
                        npc.getLastname() == null ? null : npc.getLastname().getLastname())
                .filter(Objects::nonNull)
                .collect(Collectors.joining(" "));
    }
}
