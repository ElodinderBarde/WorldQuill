package ch.Elodin.RealmQuill.slices.npc.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.npc.entity.NpcDayLocation;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcDayLocationRequest;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.response.NpcDayLocationDTO;
import ch.Elodin.RealmQuill.slices.shop.entity.Shop;
import ch.Elodin.RealmQuill.slices.world.entity.Campaign;
import ch.Elodin.RealmQuill.slices.world.entity.Location;
import ch.Elodin.RealmQuill.slices.world.entity.MapMarker;
import ch.Elodin.RealmQuill.slices.world.entity.TimeOfDay;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;
import java.util.Objects;
import java.util.Optional;

/**
 * Daily routine of an NPC: for each time of day (morning, noon, evening, night) a place and optionally a target in it,
 * a shop (workplace, tavern, temple) or a marker of the place map (home, church).
 */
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

    /** Sets the place of one time of day; no place, no target, no position and no activity removes the entry. */
    @Transactional
    public NpcDayLocationDTO set(int npcId, TimeOfDay time, NpcDayLocationRequest request) {
        if (time == null) {
            throw new IllegalArgumentException("Die Tageszeit fehlt.");
        }
        if (request.shopId() != null && request.markerId() != null) {
            throw new IllegalArgumentException("Ein Eintrag zeigt entweder auf einen Shop oder auf eine Markierung.");
        }
        final String position = normalizedPosition(request.position());
        final Optional<NpcDayLocation> existing = entryAt(dayLocationGateway.findByNpc(npcId), time);
        if (request.locationId() == null && request.shopId() == null && request.markerId() == null && position == null
                && request.activity() == null) {
            existing.ifPresent(dayLocationGateway::delete);
            return emptyAt(time);
        }
        final Npc npc = npcGateway.getById(npcId);
        final Shop shop = request.shopId() == null ? null : existing(Shop.class, request.shopId(), "Shop");
        final MapMarker marker = request.markerId() == null ? null : existing(MapMarker.class, request.markerId(), "Markierung");
        final Location place = placeOf(request.locationId(), shop, marker);
        requireSameWorld(npc, place == null ? null : place.getCampaign());
        requireSameWorld(npc, shop == null ? null : shop.getCampaign());

        final NpcDayLocation entry = existing.orElseGet(() -> newEntry(npc, time));
        entry.setLocation(place);
        entry.setShop(shop);
        entry.setMarker(marker);
        entry.setPosition(position);
        entry.setActivity(request.activity());
        return toDto(dayLocationGateway.save(entry));
    }

    // The place follows from the target; a chosen place must match it, so the filter on the page cannot lie.
    private Location placeOf(Integer locationId, Shop shop, MapMarker marker) {
        final Location requested = locationId == null ? null : existing(Location.class, locationId, "Ort");
        final Location ofTarget = shop != null ? shop.getLocation() : marker != null ? markerPlace(marker) : null;
        if (ofTarget == null) {
            return requested;
        }
        if (requested != null && requested.getId() != ofTarget.getId()) {
            throw new IllegalArgumentException(shop != null
                    ? "Der Shop liegt nicht in diesem Ort." : "Die Markierung liegt nicht auf der Karte dieses Ortes.");
        }
        return ofTarget;
    }

    private static Location markerPlace(MapMarker marker) {
        if (marker.getLocation() == null) {
            throw new IllegalArgumentException("Die Markierung liegt auf keiner Ortskarte.");
        }
        return marker.getLocation();
    }

    // A place or shop of another world would not appear in the world of the NPC.
    private static void requireSameWorld(Npc npc, Campaign targetWorld) {
        final Integer npcWorld = worldId(npc.getCampaign());
        final Integer world = worldId(targetWorld);
        if (npcWorld != null && world != null && !Objects.equals(npcWorld, world)) {
            throw new IllegalArgumentException("Der Ort gehört zu einer anderen Welt als der NPC.");
        }
    }

    private <T> T existing(Class<T> type, int id, String what) {
        return catalog.<T, Integer>findById(type, id)
                .orElseThrow(() -> new IllegalArgumentException(what + " nicht gefunden: " + id));
    }

    private static Optional<NpcDayLocation> entryAt(List<NpcDayLocation> entries, TimeOfDay time) {
        return entries.stream().filter(entry -> entry.getTimeOfDay() == time).findFirst();
    }

    private static NpcDayLocationDTO emptyAt(TimeOfDay time) {
        return new NpcDayLocationDTO(time, null, null, null, null, null, null, null, null);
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

    private static Integer worldId(Campaign campaign) {
        return campaign == null ? null : campaign.getId();
    }

    private static NpcDayLocationDTO toDto(NpcDayLocation entry) {
        final Location location = entry.getLocation();
        final Shop shop = entry.getShop();
        final MapMarker marker = entry.getMarker();
        return new NpcDayLocationDTO(entry.getTimeOfDay(),
                location == null ? null : location.getId(), location == null ? null : placeName(location),
                shop == null ? null : shop.getShopId(), shop == null ? null : shop.getName(),
                marker == null ? null : marker.getId(), marker == null ? null : markerLabel(marker),
                entry.getPosition(), entry.getActivity());
    }

    private static String markerLabel(MapMarker marker) {
        if (marker.getLabel() != null && !marker.getLabel().isBlank()) {
            return marker.getLabel();
        }
        if (marker.getShop() != null) {
            return marker.getShop().getName();
        }
        if (marker.getNpc() != null) {
            return marker.getNpc().displayName();
        }
        return "Markierung " + marker.getId();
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
        if (location.getBattlemap() != null) {
            return location.getBattlemap().getName();
        }
        return "Ort " + location.getId();
    }
}
