package ch.Elodin.RealmQuill.slices.reputation.entity;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * Spreads a reputation change with one clan to the clans related to it (one step, no chain).
 * The relation counts in both directions; when both directions exist, the stronger one wins.
 */
public class ReputationSpread {

    public record Effect(int clanId, ClanRelation relation, int change) {
    }

    public List<Effect> effects(int sourceClanId, int change, List<ReputationConflict> relations) {
        final Map<Integer, ClanRelation> relatedClans = new LinkedHashMap<>();
        relations.forEach(relation -> otherClanId(relation, sourceClanId).ifPresent(otherClanId ->
                relatedClans.merge(otherClanId, relation.getRelation(), ReputationSpread::stronger)));
        return relatedClans.entrySet().stream()
                .map(entry -> new Effect(entry.getKey(), entry.getValue(), entry.getValue().spread(change)))
                .filter(effect -> effect.change() != 0)
                .toList();
    }

    private static Optional<Integer> otherClanId(ReputationConflict relation, int clanId) {
        final int source = relation.getId().getSourceClanId();
        final int target = relation.getId().getTargetClanId();
        if (source == target) {
            return Optional.empty();
        }
        if (source == clanId) {
            return Optional.of(target);
        }
        return target == clanId ? Optional.of(source) : Optional.empty();
    }

    private static ClanRelation stronger(ClanRelation first, ClanRelation second) {
        return Math.abs(second.sharePercent()) > Math.abs(first.sharePercent()) ? second : first;
    }
}
