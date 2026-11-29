package ch.Elodin.RealmQuill.slices.world.usecase.model.request;

import ch.Elodin.RealmQuill.slices.world.usecase.model.response.WorldNodeType;

/**
 * New entry of the World tree with only a name. parentType/parentId: settlement (CITY, VILLAGE, SITE) of a shop,
 * clan or quest; FACTION of a city, village or site; null or CAMPAIGN = without settlement or faction.
 */
public record WorldEntryRequest(WorldNodeType type, String name, WorldNodeType parentType, Integer parentId) {
}
