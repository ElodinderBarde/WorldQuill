package ch.Elodin.RealmQuill.slices.family.usecase;

import ch.Elodin.RealmQuill.slices.family.entity.RelationType;
import ch.Elodin.RealmQuill.slices.family.usecase.RelativeAgeRule.AgeRange;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.RaceAges;
import org.junit.jupiter.api.Test;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class RelativeAgeRuleTest {

    private static final RaceAges HUMAN = new RaceAges(18, 90);

    private final RelativeAgeRule rule = new RelativeAgeRule();

    @Test
    void parent_isOneToTwoGenerationsOlder() {
        assertEquals(Optional.of(new AgeRange(48, 66)), rule.rangeFor(RelationType.PARENT, 30, HUMAN));
    }

    @Test
    void parent_isCappedAtTheMaximumAgeOfTheRace() {
        assertEquals(Optional.of(new AgeRange(88, 90)), rule.rangeFor(RelationType.PARENT, 70, HUMAN));
    }

    @Test
    void child_ofAnNpcThatIsNotAdult_isNotPossible() {
        assertTrue(rule.rangeFor(RelationType.CHILD, 15, HUMAN).isEmpty());
    }

    @Test
    void child_isAtLeastOneGenerationYounger() {
        assertEquals(Optional.of(new AgeRange(0, 22)), rule.rangeFor(RelationType.CHILD, 40, HUMAN));
    }

    @Test
    void grandparent_ofAnOldNpc_isNotPossible() {
        assertTrue(rule.rangeFor(RelationType.GRANDPARENT, 60, HUMAN).isEmpty());
    }

    @Test
    void partner_isAdultAndAboutTheSameAge() {
        assertEquals(Optional.of(new AgeRange(21, 39)), rule.rangeFor(RelationType.PARTNER, 30, HUMAN));
        assertEquals(Optional.of(new AgeRange(18, 29)), rule.rangeFor(RelationType.PARTNER, 20, HUMAN));
    }

    @Test
    void sibling_canBeAChild() {
        assertEquals(Optional.of(new AgeRange(1, 19)), rule.rangeFor(RelationType.SIBLING, 10, HUMAN));
    }
}
