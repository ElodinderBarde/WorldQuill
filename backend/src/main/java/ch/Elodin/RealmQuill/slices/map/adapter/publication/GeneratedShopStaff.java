package ch.Elodin.RealmQuill.slices.map.adapter.publication;

import ch.Elodin.RealmQuill.slices.map.usecase.ShopStaff;
import ch.Elodin.RealmQuill.slices.npc.adapter.mapper.NpcDraftMapper;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcGeneratorInteractor;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcWriteInteractor;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcWriteDTO;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.response.NpcProfile;

import java.util.List;
import java.util.Set;

/**
 * Staff of a shop: generated NPCs (same generator as the NPC generator page), employed in the shop. The position
 * stands in the note: RealmQuill has no field for the job of an NPC.
 */
public class GeneratedShopStaff implements ShopStaff {

    private final NpcGeneratorInteractor generator;
    private final NpcDraftMapper draftMapper;
    private final NpcWriteInteractor writer;

    public GeneratedShopStaff(NpcGeneratorInteractor generator, NpcDraftMapper draftMapper, NpcWriteInteractor writer) {
        this.generator = generator;
        this.draftMapper = draftMapper;
        this.writer = writer;
    }

    @Override
    public int hire(int shopId, Long worldId, List<String> positions, String note) {
        final List<NpcWriteDTO> fixedValues = positions.stream().map(position -> new NpcWriteDTO()).toList();
        // One batch: the generated names differ from each other and from the saved NPCs.
        final List<NpcProfile> profiles = generator.generateAll(fixedValues, Set.of());
        for (int index = 0; index < profiles.size(); ++index) {
            final NpcWriteDTO npc = draftMapper.toDraft(profiles.get(index));
            npc.setShopId(shopId);
            npc.setCampaignId(worldId == null ? null : Math.toIntExact(worldId));
            npc.setNotes("Stelle: " + positions.get(index) + ". " + note);
            writer.createNpc(npc).setFromGenerator(true);
        }
        return profiles.size();
    }
}
