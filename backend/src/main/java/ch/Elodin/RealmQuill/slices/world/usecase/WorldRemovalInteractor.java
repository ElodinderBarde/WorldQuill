package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.core.usecase.notes.EntityNoteWriter;
import ch.Elodin.RealmQuill.slices.world.entity.Campaign;
import ch.Elodin.RealmQuill.slices.world.usecase.model.WorldContents;
import ch.Elodin.RealmQuill.slices.world.usecase.model.WorldPart;
import ch.Elodin.RealmQuill.slices.world.usecase.model.response.WorldRemovalPreviewDTO;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Deletes a world (campaign) with everything in it: places, factions, clans, NPCs, shops, quests, map markers,
 * standings, log, images, maps of the Map Maker and the notes of these entries. The user account, own notes, player
 * characters, parties and the shared catalogs stay.
 * <p>
 * Plain SQL deletes the rows in the order of the foreign keys (several old foreign keys have no delete rule). Afterwards
 * the other slices remove their data (listeners) and the notes go; these steps load rows that still exist, so the
 * loaded entities never point to a deleted row.
 */
@Service
public class WorldRemovalInteractor {

    private final CampaignGateway campaignGateway;
    private final WorldRemovalStore removalStore;
    private final EntityNoteWriter noteWriter;
    private final List<WorldRemovalListener> removalListeners;

    public WorldRemovalInteractor(CampaignGateway campaignGateway, WorldRemovalStore removalStore, EntityNoteWriter noteWriter,
                                  List<WorldRemovalListener> removalListeners) {
        this.campaignGateway = campaignGateway;
        this.removalStore = removalStore;
        this.noteWriter = noteWriter;
        this.removalListeners = removalListeners;
    }

    /** Numbers for the question before the delete. NotFoundException for a world of another user. */
    @Transactional(readOnly = true)
    public WorldRemovalPreviewDTO preview(int worldId) {
        final Campaign world = campaignGateway.getById(worldId);
        final WorldContents contents = removalStore.contentsOf(world.getId());
        return new WorldRemovalPreviewDTO(world.getId(), world.getCampaignName(), contents.count(WorldPart.PLACE),
                contents.count(WorldPart.FACTION), contents.count(WorldPart.CLAN), contents.count(WorldPart.NPC),
                contents.count(WorldPart.SHOP), contents.count(WorldPart.QUEST), contents.count(WorldPart.MARKER));
    }

    /** Deletes the world of the current user. NotFoundException for a world of another user. */
    @Transactional
    public void remove(int worldId) {
        // The tenant of Hibernate restricts the load to the worlds of the current user.
        final Campaign world = campaignGateway.getById(worldId);
        final WorldContents contents = removalStore.contentsOf(world.getId());
        removalStore.removeAll(contents);
        removalListeners.forEach(listener -> listener.worldRemoved(contents));
        contents.noteIds().forEach(noteWriter::delete);
    }
}
