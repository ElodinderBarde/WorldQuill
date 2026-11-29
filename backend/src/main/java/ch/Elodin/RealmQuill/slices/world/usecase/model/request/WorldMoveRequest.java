package ch.Elodin.RealmQuill.slices.world.usecase.model.request;

import ch.Elodin.RealmQuill.slices.world.usecase.model.response.WorldNodeType;

/**
 * New place of an entry: shop or clan of an NPC; settlement (or CAMPAIGN = none) of a shop, clan or quest;
 * faction of a clan; faction (or CAMPAIGN = none) of a settlement.
 */
public record WorldMoveRequest(WorldNodeType parentType, Integer parentId) {
}
