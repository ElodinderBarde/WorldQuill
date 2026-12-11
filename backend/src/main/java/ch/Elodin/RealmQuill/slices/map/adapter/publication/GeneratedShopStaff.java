package ch.Elodin.RealmQuill.slices.map.adapter.publication;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.map.usecase.ShopStaff;
import ch.Elodin.RealmQuill.slices.map.usecase.ShopStaff.StaffOrder;
import ch.Elodin.RealmQuill.slices.npc.adapter.mapper.NpcDraftMapper;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcGeneratorInteractor;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcWriteInteractor;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcWriteDTO;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.response.NpcProfile;
import ch.Elodin.RealmQuill.slices.shop.entity.ShopEmployee;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

/**
 * Staff of a shop: generated NPCs (same generator as the NPC generator page), employed in the shop with a role.
 * The shop page lists only NPCs with a role (shop_employee). A position of the shop type (job_position) without a
 * role of the same name gets a new role, so the staff is visible.
 */
public class GeneratedShopStaff implements ShopStaff {

    private final NpcGeneratorInteractor generator;
    private final NpcDraftMapper draftMapper;
    private final NpcWriteInteractor writer;
    private final EntityGateway<ShopEmployee, Integer> roles;

    public GeneratedShopStaff(NpcGeneratorInteractor generator, NpcDraftMapper draftMapper, NpcWriteInteractor writer,
                              EntityGatewayCatalog gateways) {
        this.generator = generator;
        this.draftMapper = draftMapper;
        this.writer = writer;
        this.roles = gateways.gatewayFor(ShopEmployee.class);
    }

    @Override
    public int hire(List<StaffOrder> orders, Long worldId, String note) {
        final List<NpcWriteDTO> drafts = new ArrayList<>();
        final List<NpcProfile> profiles = generator.generateAll(
                orders.stream().flatMap(order -> order.positions().stream()).map(position -> new NpcWriteDTO()).toList(),
                Set.of());
        final Map<String, Integer> roleIds = roleIdsByName();
        int index = 0;
        for (final StaffOrder order : orders) {
            for (final String position : order.positions()) {
                final NpcWriteDTO npc = draftMapper.toDraft(profiles.get(index++));
                npc.setShopId(order.shopId());
                npc.setCampaignId(worldId == null ? null : Math.toIntExact(worldId));
                npc.setShopEmployeeRole(roleIds.computeIfAbsent(key(position), name -> newRole(position)));
                npc.setNotes(note);
                drafts.add(npc);
            }
        }
        writer.createNpcs(drafts).forEach(npc -> npc.setFromGenerator(true));
        return drafts.size();
    }

    private Map<String, Integer> roleIdsByName() {
        final Map<String, Integer> ids = new HashMap<>();
        roles.findAll().stream().filter(role -> role.getPosition() != null)
                .forEach(role -> ids.putIfAbsent(key(role.getPosition()), role.getId()));
        return ids;
    }

    private Integer newRole(String position) {
        final ShopEmployee role = new ShopEmployee();
        role.setPosition(position.strip());
        return roles.save(role).getId();
    }

    private static String key(String position) {
        return position.strip().toLowerCase(Locale.ROOT);
    }
}
