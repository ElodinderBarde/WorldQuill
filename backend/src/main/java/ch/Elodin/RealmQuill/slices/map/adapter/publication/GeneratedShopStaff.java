package ch.Elodin.RealmQuill.slices.map.adapter.publication;

import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.ClassGeneration;
import ch.Elodin.RealmQuill.slices.map.usecase.ShopStaff;
import ch.Elodin.RealmQuill.slices.map.usecase.ShopStaff.StaffOrder;
import ch.Elodin.RealmQuill.slices.map.usecase.model.StaffPosition;
import ch.Elodin.RealmQuill.slices.npc.adapter.mapper.NpcDraftMapper;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcGeneratorInteractor;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcWriteInteractor;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcWriteDTO;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.response.NpcProfile;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;

/**
 * Staff of a shop: generated NPCs (same generator as the NPC generator page), employed in the shop with the global
 * position of the shop type (shop_employee id). The shop page lists only NPCs with a position.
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
    public int hire(List<StaffOrder> orders, Long worldId, String note) {
        final List<NpcWriteDTO> drafts = new ArrayList<>();
        final List<NpcProfile> profiles = generator.generateAll(
                orders.stream().flatMap(order -> order.positions().stream()).map(position -> new NpcWriteDTO()).toList(),
                Set.of(), ClassGeneration.SOMETIMES);
        int index = 0;
        for (final StaffOrder order : orders) {
            for (final StaffPosition position : order.positions()) {
                final NpcWriteDTO npc = draftMapper.toDraft(profiles.get(index++));
                npc.setShopId(order.shopId());
                npc.setCampaignId(worldId == null ? null : Math.toIntExact(worldId));
                npc.setShopEmployeeRole(position.id());
                npc.setNotes(note);
                drafts.add(npc);
            }
        }
        writer.createNpcs(drafts).forEach(npc -> npc.setFromGenerator(true));
        return drafts.size();
    }
}
