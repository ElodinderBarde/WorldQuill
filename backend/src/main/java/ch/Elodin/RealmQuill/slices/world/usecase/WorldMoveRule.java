package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.slices.world.usecase.model.response.WorldNodeType;

import java.util.Map;
import java.util.Set;

/**
 * Which entry can be moved where in the World tree (drag and drop). The meaning of a move:
 * NPC into a shop = works there (clan stays), NPC into a clan = becomes member (shop stays);
 * shop, clan or quest into a settlement = is there, into the campaign = without settlement.
 */
public final class WorldMoveRule {

    private static final Set<WorldNodeType> PLACES = Set.of(WorldNodeType.CITY, WorldNodeType.VILLAGE, WorldNodeType.CAMPAIGN);

    private static final Map<WorldNodeType, Set<WorldNodeType>> TARGETS = Map.of(
            WorldNodeType.NPC, Set.of(WorldNodeType.SHOP, WorldNodeType.CLAN),
            WorldNodeType.SHOP, PLACES,
            WorldNodeType.CLAN, PLACES,
            WorldNodeType.QUEST, PLACES);

    private WorldMoveRule() {
    }

    public static boolean allows(WorldNodeType entry, WorldNodeType target) {
        return entry != null && target != null && TARGETS.getOrDefault(entry, Set.of()).contains(target);
    }
}
