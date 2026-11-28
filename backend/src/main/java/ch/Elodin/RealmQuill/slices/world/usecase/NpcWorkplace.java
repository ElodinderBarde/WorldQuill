package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.shop.entity.Shop;
import ch.Elodin.RealmQuill.slices.shop.entity.ShopRelations;

import org.springframework.stereotype.Component;

/**
 * Workplace of an NPC (shop relation). A new workplace gets a new relation row with the roles of the old one,
 * because the old row can belong to other NPCs too. Used by drag and drop in the tree and by the summary.
 */
@Component
public class NpcWorkplace {

    private final EntityGatewayCatalog gatewayCatalog;

    public NpcWorkplace(EntityGatewayCatalog gatewayCatalog) {
        this.gatewayCatalog = gatewayCatalog;
    }

    /** shopId null: the NPC has no workplace any more. The caller saves the NPC. */
    public void assign(Npc npc, Integer shopId) {
        if (shopId == null) {
            npc.setShop_relations_ID(null);
            return;
        }
        final ShopRelations previous = npc.getShop_relations_ID();
        final ShopRelations relation = new ShopRelations();
        relation.setShop(gatewayCatalog.<Shop, Integer>gatewayFor(Shop.class).getById(shopId));
        if (previous != null) {
            relation.setShopEmployeeRole(previous.getShopEmployeeRole());
            relation.setShopCustomerRole(previous.getShopCustomerRole());
        }
        npc.setShop_relations_ID(gatewayCatalog.<ShopRelations, Integer>gatewayFor(ShopRelations.class).save(relation));
    }
}
