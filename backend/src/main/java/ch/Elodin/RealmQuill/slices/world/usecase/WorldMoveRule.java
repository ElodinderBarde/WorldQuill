package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.slices.world.usecase.model.response.WorldNodeType;

import java.util.Map;
import java.util.Set;

/**
 * Which entry can be moved where in the World tree (drag and drop). The meaning of a move:
 * NPC into a shop = works there (clan stays), NPC into a clan = becomes member (shop stays);
 * shop, clan or quest into a settlement = is there, into the campaign = without settlement;
 * clan into a faction = belongs to it (settlement stays);
 * settlement (city, village, other place) into a faction = belongs to it, into the campaign = without faction;
 * other place into a city, village or other place = sub-place of it (only with a site type, checked by
 * {@link PlaceNesting} in the use case);
 * battlemap into a city, village or other place = part of it (takes its faction), into a faction = without parent
 * in that faction, into the campaign = without parent and faction.
 */
public final class WorldMoveRule {

    private static final Set<WorldNodeType> PLACES = Set.of(WorldNodeType.CITY, WorldNodeType.VILLAGE,
            WorldNodeType.SITE, WorldNodeType.BATTLEMAP, WorldNodeType.CAMPAIGN);
    private static final Set<WorldNodeType> FACTION_OR_NONE = Set.of(WorldNodeType.FACTION, WorldNodeType.CAMPAIGN);
    private static final Set<WorldNodeType> CLAN_TARGETS = Set.of(WorldNodeType.CITY, WorldNodeType.VILLAGE,
            WorldNodeType.SITE, WorldNodeType.BATTLEMAP, WorldNodeType.CAMPAIGN, WorldNodeType.FACTION);
    private static final Set<WorldNodeType> PARENT_OR_FACTION = Set.of(WorldNodeType.CITY, WorldNodeType.VILLAGE,
            WorldNodeType.SITE, WorldNodeType.FACTION, WorldNodeType.CAMPAIGN);

    private static final Map<WorldNodeType, Set<WorldNodeType>> TARGETS = Map.of(
            WorldNodeType.NPC, Set.of(WorldNodeType.SHOP, WorldNodeType.CLAN),
            WorldNodeType.SHOP, PLACES,
            WorldNodeType.CLAN, CLAN_TARGETS,
            WorldNodeType.QUEST, PLACES,
            WorldNodeType.CITY, FACTION_OR_NONE,
            WorldNodeType.VILLAGE, FACTION_OR_NONE,
            WorldNodeType.SITE, PARENT_OR_FACTION,
            WorldNodeType.BATTLEMAP, PARENT_OR_FACTION);

    private WorldMoveRule() {
    }

    public static boolean allows(WorldNodeType entry, WorldNodeType target) {
        return entry != null && target != null && TARGETS.getOrDefault(entry, Set.of()).contains(target);
    }
}
