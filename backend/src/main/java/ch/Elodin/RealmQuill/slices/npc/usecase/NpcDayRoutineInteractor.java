package ch.Elodin.RealmQuill.slices.npc.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.npc.entity.NpcDayLocation;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcDayLocationRequest;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.response.NpcDayLocationDTO;
import ch.Elodin.RealmQuill.slices.world.entity.Campaign;
import ch.Elodin.RealmQuill.slices.world.entity.Location;
import ch.Elodin.RealmQuill.slices.world.entity.TimeOfDay;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;
import java.util.Objects;
import java.util.Optional;

/** Daily routine of an NPC: the place for each time of day (morning, noon, evening, night). */
@Service
public class NpcDayRoutineInteractor {

    static final int MAX_POSITION_LENGTH = 100;

    private final NpcDayLocationGateway dayLocationGateway;
    private final NpcGateway npcGateway;
    private final EntityGatewayCatalog catalog;

    public NpcDayRoutineInteractor(NpcDayLocationGateway dayLocationGateway, NpcGateway npcGateway, EntityGatewayCatalog catalog) {
        this.dayLocationGateway = dayLocationGateway;
        this.npcGateway = npcGateway;
        this.catalog = catalog;
    }

    /** All four times of day in the order of the day; a time without entry has empty fields. */
    @Transactional(readOnly = true)
    public List<NpcDayLocationDTO> routine(int npcId) {
        final List<NpcDayLocation> entries = dayLocationGateway.findByNpc(npcId);
        return Arrays.stream(TimeOfDay.values())
                .map(time -> entryAt(entries, time).map(NpcDayRoutineInteractor::toDto).orElseGet(() -> emptyAt(time)))
                .toList();
    }

    /** Sets the place of one time of day; no location and no position removes the entry. */
    @Transactional
    public NpcDayLocationDTO set(int npcId, TimeOfDay time, NpcDayLocationRequest request) {
        if (time == null) {
            throw new IllegalArgumentException("Die Tageszeit fehlt.");
        }
        final String position = normalizedPosition(request.position());
        final Optional<NpcDayLocation> existing = entryAt(dayLocationGateway.findByNpc(npcId), time);
        if (request.locationId() == null && position == null) {
            existing.ifPresent(dayLocationGateway::delete);
            return emptyAt(time);
        }
        final Npc npc = npcGateway.getById(npcId);
        final NpcDayLocation entry = existing.orElseGet(() -> newEntry(npc, time));
        entry.setLocation(request.locationId() == null ? null : locationOfSameWorld(npc, request.locationId()));
        entry.setPosition(position);
        return toDto(dayLocationGateway.save(entry));
    }

    private static Optional<NpcDayLocation> entryAt(List<NpcDayLocation> entries, TimeOfDay time) {
        return entries.stream().filter(entry -> entry.getTimeOfDay() == time).findFirst();
    }

    private static NpcDayLocationDTO emptyAt(TimeOfDay time) {
        return new NpcDayLocationDTO(time, null, null, null);
    }

    private static NpcDayLocation newEntry(Npc npc, TimeOfDay time) {
        final NpcDayLocation entry = new NpcDayLocation();
        entry.setNpc(npc);
        entry.setTimeOfDay(time);
        return entry;
    }

    private static String normalizedPosition(String position) {
        if (position == null || position.isBlank()) {
            return null;
        }
        final String trimmed = position.trim();
        if (trimmed.length() > MAX_POSITION_LENGTH) {
            throw new IllegalArgumentException("Die Position darf höchstens " + MAX_POSITION_LENGTH + " Zeichen haben.");
        }
        return trimmed;
    }

    // A place of another world would not appear in the world of the NPC.
    private Location locationOfSameWorld(Npc npc, int locationId) {
        final Location location = catalog.<Location, Integer>findById(Location.class, locationId)
                .orElseThrow(() -> new IllegalArgumentException("Ort nicht gefunden: " + locationId));
        final Integer npcWorld = worldId(npc.getCampaign());
        final Integer locationWorld = worldId(location.getCampaign());
        if (npcWorld != null && locationWorld != null && !Objects.equals(npcWorld, locationWorld)) {
            throw new IllegalArgumentException("Der Ort gehört zu einer anderen Welt als der NPC.");
        }
        return location;
    }

    private static Integer worldId(Campaign campaign) {
        return campaign == null ? null : campaign.getId();
    }

    private static NpcDayLocationDTO toDto(NpcDayLocation entry) {
        final Location location = entry.getLocation();
        return new NpcDayLocationDTO(entry.getTimeOfDay(), location == null ? null : location.getId(),
                location == null ? null : placeName(location), entry.getPosition());
    }

    private static String placeName(Location location) {
        if (location.getCity() != null) {
            return location.getCity().getCityName();
        }
        if (location.getVillage() != null) {
            return location.getVillage().getName();
        }
        if (location.getSite() != null) {
            return location.getSite().getName();
        }
        return "Ort " + location.getId();
    }
}
