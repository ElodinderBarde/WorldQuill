package ch.Elodin.RealmQuill.slices.monster.usecase.official;

import ch.Elodin.RealmQuill.core.entity.OfficialRules;
import ch.Elodin.RealmQuill.core.usecase.official.OfficialEntry;
import ch.Elodin.RealmQuill.slices.monster.entity.AbilityScore;
import ch.Elodin.RealmQuill.slices.monster.entity.ActionSection;
import ch.Elodin.RealmQuill.slices.monster.entity.Monster;
import ch.Elodin.RealmQuill.slices.monster.entity.MonsterAction;
import ch.Elodin.RealmQuill.slices.monster.entity.MonsterStatBlock;
import ch.Elodin.RealmQuill.slices.monster.usecase.MonsterActionGateway;
import ch.Elodin.RealmQuill.slices.monster.usecase.MonsterGateway;
import ch.Elodin.RealmQuill.slices.monster.usecase.MonsterStatBlockGateway;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.mockito.InOrder;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class OfficialMonsterCatalogTest {

    private static final int MONSTER_ID = 42;
    private static final int PAGE = 260;
    private static final double CHALLENGE = 0.25;
    private static final int TWELVE = 12;

    private final MonsterGateway monsters = mock(MonsterGateway.class);
    private final MonsterStatBlockGateway statBlocks = mock(MonsterStatBlockGateway.class);
    private final MonsterActionGateway actions = mock(MonsterActionGateway.class);
    private final OfficialMonsterCatalog catalog =
            new OfficialMonsterCatalog(monsters, statBlocks, actions, new CreatureKeyword());

    @Test
    void write_monsterRow_statBlockAndActionsWithTheNewId() {
        when(monsters.save(any())).thenAnswer(call -> {
            final Monster saved = call.getArgument(0);
            saved.setId(MONSTER_ID);
            return saved;
        });
        when(statBlocks.findById(MONSTER_ID)).thenReturn(Optional.empty());
        final Monster monster = catalog.create();

        catalog.write(new OfficialEntry<>("wolf", "hash", wolf()), monster);

        assertEquals("Wolf", monster.getMonsterName());
        assertEquals("wolf", monster.getSrdKey());
        assertEquals("hash", monster.getContentHash());
        assertEquals(OfficialRules.SOURCE_NAME, monster.getSourceBook());
        assertEquals(PAGE, monster.getPage1());
        assertEquals("Tier", monster.getKeyword());
        assertEquals(1, monster.getIsShiftable());

        final ArgumentCaptor<MonsterStatBlock> block = ArgumentCaptor.forClass(MonsterStatBlock.class);
        @SuppressWarnings("unchecked")
        final ArgumentCaptor<List<MonsterAction>> written = ArgumentCaptor.forClass(List.class);
        final InOrder order = inOrder(monsters, statBlocks, actions);
        order.verify(monsters).save(monster);
        order.verify(statBlocks).save(block.capture());
        order.verify(actions).deleteByMonsterId(MONSTER_ID);
        order.verify(actions).saveAll(written.capture());

        assertEquals(MONSTER_ID, block.getValue().getMonsterId());
        assertEquals(TWELVE, block.getValue().getAbilities().get("str").score());
        final MonsterAction bite = written.getValue().get(1);
        assertEquals(MONSTER_ID, bite.getMonsterId());
        assertEquals(ActionSection.ACTIONS, bite.getSection());
        assertEquals(ActionSection.BONUS_ACTIONS, written.getValue().get(2).getSection());
    }

    private static MonsterDefinition wolf() {
        return new MonsterDefinition("Wolf", "Wolf", "Mittelgroßes Tier, gesinnungslos", TWELVE, "12", 11, "11 (2W8 + 2)",
                "+2 (12)", "12 m", "Wahrnehmung +5", "", "", "", "", "Passive Wahrnehmung 15", "Keine", CHALLENGE,
                "1/4 (EP 50; ÜB +2)", 50, Map.of("str", new AbilityScore(TWELVE, 1, 1)), false,
                List.of(new ActionDefinition("traits", 0, "Rudeltaktik", "..."),
                        new ActionDefinition("actions", 0, "Biss", "..."),
                        new ActionDefinition("bonusActions", 0, "Sprung", "...")),
                PAGE);
    }
}
