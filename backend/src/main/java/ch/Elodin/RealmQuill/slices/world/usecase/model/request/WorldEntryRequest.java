package ch.Elodin.RealmQuill.slices.world.usecase.model.request;

import ch.Elodin.RealmQuill.slices.world.entity.FactionKind;
import ch.Elodin.RealmQuill.slices.world.entity.SiteType;
import ch.Elodin.RealmQuill.slices.world.usecase.model.response.WorldNodeType;

/**
 * New entry of the World tree with only a name. parentType/parentId: settlement (CITY, VILLAGE, SITE, BATTLEMAP) of a
 * shop, clan or quest; FACTION of a city, village or site; FACTION or the parent place (CITY, VILLAGE, SITE) of a
 * battlemap; null or CAMPAIGN = without settlement or faction.
 * kind: only for a new faction (null = political). siteType: only for a new site (null = other place without type,
 * HAMLET = Weiler ...).
 */
public record WorldEntryRequest(WorldNodeType type, String name, WorldNodeType parentType, Integer parentId,
                                FactionKind kind, SiteType siteType) {

    public WorldEntryRequest(WorldNodeType type, String name, WorldNodeType parentType, Integer parentId,
                             FactionKind kind) {
        this(type, name, parentType, parentId, kind, null);
    }

    public WorldEntryRequest(WorldNodeType type, String name, WorldNodeType parentType, Integer parentId) {
        this(type, name, parentType, parentId, null);
    }
}
