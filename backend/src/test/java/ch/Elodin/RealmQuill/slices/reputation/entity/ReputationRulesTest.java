package ch.Elodin.RealmQuill.slices.reputation.entity;

import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;

class ReputationRulesTest {

    private static final int CLAN_A = 1;
    private static final int CLAN_B = 2;
    private static final int CLAN_C = 3;
    private static final int CLAN_D = 4;

    @Test
    void changeStaysWithinTheRange_andReportsWhatTookEffect() {
        final Reputation reputation = new Reputation();
        assertEquals(950, reputation.applyChange(950));
        assertEquals(50, reputation.effectiveChange(200));
        assertEquals(50, reputation.applyChange(200));
        assertEquals(Reputation.MAX_AMOUNT, reputation.getAmount());
        assertEquals(-2000, reputation.applyChange(-2500));
        assertEquals(Reputation.MIN_AMOUNT, reputation.getAmount());
    }

    @Test
    void replay_appliesTheRemainingBookingsWithinTheRange() {
        final Reputation reputation = new Reputation();
        final ReputationEvent up = booking(reputation, 50);
        final ReputationEvent down = booking(reputation, -30);

        reputation.replay(990, List.of(up, down));

        assertEquals(Reputation.MAX_AMOUNT, up.getAmountAfter());
        assertEquals(970, down.getAmountAfter());
        assertEquals(970, reputation.getAmount());
    }

    private static ReputationEvent booking(Reputation reputation, int change) {
        final ReputationEvent event = new ReputationEvent();
        event.setReputation(reputation);
        event.setAmountChange(change);
        return event;
    }

    @Test
    void tiers() {
        assertEquals(ReputationTier.HATED, ReputationTier.of(-1000));
        assertEquals(ReputationTier.HATED, ReputationTier.of(-600));
        assertEquals(ReputationTier.HOSTILE, ReputationTier.of(-599));
        assertEquals(ReputationTier.NEUTRAL, ReputationTier.of(0));
        assertEquals(ReputationTier.NEUTRAL, ReputationTier.of(199));
        assertEquals(ReputationTier.FRIENDLY, ReputationTier.of(200));
        assertEquals(ReputationTier.HONORED, ReputationTier.of(600));
        assertEquals(ReputationTier.REVERED, ReputationTier.of(1000));
    }

    @Test
    void changeSpreadsOverRelationsInBothDirections() {
        final List<ReputationConflict> relations = List.of(
                relation(CLAN_A, CLAN_B, ClanRelation.ALLY),
                relation(CLAN_C, CLAN_A, ClanRelation.ENEMY),
                relation(CLAN_A, CLAN_D, ClanRelation.NEUTRAL),
                relation(CLAN_B, CLAN_C, ClanRelation.ENEMY));

        assertEquals(List.of(new ReputationSpread.Effect(CLAN_B, ClanRelation.ALLY, 5),
                        new ReputationSpread.Effect(CLAN_C, ClanRelation.ENEMY, -5)),
                new ReputationSpread().effects(CLAN_A, 10, relations));
    }

    @Test
    void smallChange_givesNoSpread_andTheStrongerDirectionWins() {
        final List<ReputationConflict> relations = List.of(
                relation(CLAN_A, CLAN_B, ClanRelation.FRIENDLY),
                relation(CLAN_B, CLAN_A, ClanRelation.ENEMY));

        assertEquals(List.of(), new ReputationSpread().effects(CLAN_A, 1, relations));
        assertEquals(List.of(new ReputationSpread.Effect(CLAN_B, ClanRelation.ENEMY, 10)),
                new ReputationSpread().effects(CLAN_A, -20, relations));
    }

    private static ReputationConflict relation(int source, int target, ClanRelation kind) {
        final ReputationConflict relation = new ReputationConflict();
        relation.setId(new ReputationConflictKey(source, target));
        relation.setRelation(kind);
        return relation;
    }
}
