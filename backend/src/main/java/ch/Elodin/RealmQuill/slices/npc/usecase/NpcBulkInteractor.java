package ch.Elodin.RealmQuill.slices.npc.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.core.usecase.model.request.PageQuery;
import ch.Elodin.RealmQuill.core.usecase.model.response.PageResult;
import ch.Elodin.RealmQuill.core.usecase.notes.EntityNoteUpdater;
import ch.Elodin.RealmQuill.core.usecase.random.RandomSelector;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcFilterRequest;
import ch.Elodin.RealmQuill.slices.world.entity.Location;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * Actions on many NPCs at once (NPC list): delete the chosen or all filtered NPCs, and give NPCs without place a random
 * place of their world. Every action works only on NPCs of the current user.
 */
@Service
public class NpcBulkInteractor {

    private final NpcGateway npcGateway;
    private final NpcRemovalStore removalStore;
    private final EntityGatewayCatalog gatewayCatalog;
    private final EntityNoteUpdater noteUpdater;
    private final RandomSelector random;

    public NpcBulkInteractor(NpcGateway npcGateway, NpcRemovalStore removalStore, EntityGatewayCatalog gatewayCatalog,
                             EntityNoteUpdater noteUpdater, RandomSelector random) {
        this.npcGateway = npcGateway;
        this.removalStore = removalStore;
        this.gatewayCatalog = gatewayCatalog;
        this.noteUpdater = noteUpdater;
        this.random = random;
    }

    /** Deletes the given NPCs; ids of other users are ignored. Returns the number of deleted NPCs. */
    @Transactional
    public int remove(Collection<Integer> npcIds) {
        final List<Integer> ownIds = npcIds.isEmpty() ? List.of() : npcGateway.findOwnIds(npcIds);
        return removeOwn(ownIds.stream().map(npcGateway::getById).toList());
    }

    /** Deletes every NPC that matches the filter of the NPC list. */
    @Transactional
    public int removeMatching(NpcFilterRequest filter) {
        return removeOwn(matching(filter));
    }

    private int removeOwn(List<Npc> npcs) {
        if (npcs.isEmpty()) {
            return 0;
        }
        // The note of an NPC is a world note: the note slice deletes it with its links. The NPC rows go with plain SQL,
        // so the loaded NPCs must stay unchanged (see EntityNoteUpdater.removeNoteOnly).
        npcs.stream().filter(npc -> npc.getNoteId() != null).forEach(noteUpdater::removeNoteOnly);
        removalStore.removeAll(npcs.stream().map(Npc::getNpc_ID).toList());
        return npcs.size();
    }

    /**
     * Gives every matching NPC without place a random place (city or village) of its world. NPCs without world or in a
     * world without places stay as they are. Returns the number of placed NPCs.
     */
    @Transactional
    public int placeUnplaced(NpcFilterRequest filter) {
        final Map<Integer, List<Location>> placesByWorld = gatewayCatalog.<Location, Integer>gatewayFor(Location.class)
                .findAll().stream()
                .filter(place -> place.getCampaign() != null)
                .collect(Collectors.groupingBy(place -> place.getCampaign().getId()));
        int placed = 0;
        for (final Npc npc : matching(filter)) {
            if (npc.getLocation() != null || npc.getCampaign() == null) {
                continue;
            }
            final Optional<Location> place = random.pickOne(placesByWorld.getOrDefault(npc.getCampaign().getId(), List.of()));
            if (place.isPresent()) {
                npc.setLocation(place.get());
                npcGateway.save(npc);
                ++placed;
            }
        }
        return placed;
    }

    private List<Npc> matching(NpcFilterRequest filter) {
        final List<Npc> npcs = new ArrayList<>();
        PageResult<Npc> page = npcGateway.findPage(filter, new PageQuery(0, PageQuery.MAX_SIZE));
        npcs.addAll(page.items());
        while (page.hasNext()) {
            page = npcGateway.findPage(filter, new PageQuery(page.page() + 1, PageQuery.MAX_SIZE));
            npcs.addAll(page.items());
        }
        return npcs.stream().filter(Objects::nonNull).toList();
    }
}
