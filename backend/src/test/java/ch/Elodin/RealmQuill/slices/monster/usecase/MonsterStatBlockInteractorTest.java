package ch.Elodin.RealmQuill.slices.monster.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.slices.monster.entity.Monster;
import ch.Elodin.RealmQuill.slices.monster.entity.MonsterStatBlock;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class MonsterStatBlockInteractorTest {

    private static final int BOOK_ID = 1;
    private static final int SRD_ID = 2;

    private final MonsterInteractor monsters = mock(MonsterInteractor.class);
    private final MonsterStatBlockGateway statBlocks = mock(MonsterStatBlockGateway.class);
    private final MonsterActionGateway actions = mock(MonsterActionGateway.class);
    private final MonsterStatBlockInteractor interactor = new MonsterStatBlockInteractor(monsters, statBlocks, actions);

    @Test
    void officialMonster_ownStatBlock() {
        final MonsterStatBlock block = block(SRD_ID);
        when(monsters.getVisible(SRD_ID)).thenReturn(monster(SRD_ID, null));
        when(statBlocks.findById(SRD_ID)).thenReturn(Optional.of(block));
        when(actions.findByMonsterId(SRD_ID)).thenReturn(List.of());

        assertSame(block, interactor.of(SRD_ID).values());
    }

    @Test
    void bookMonster_statBlockOfTheOfficialTwin() {
        final MonsterStatBlock block = block(SRD_ID);
        when(monsters.getVisible(BOOK_ID)).thenReturn(monster(BOOK_ID, SRD_ID));
        when(statBlocks.findById(BOOK_ID)).thenReturn(Optional.empty());
        when(statBlocks.findById(SRD_ID)).thenReturn(Optional.of(block));
        when(actions.findByMonsterId(SRD_ID)).thenReturn(List.of());

        assertEquals(SRD_ID, interactor.of(BOOK_ID).values().getMonsterId());
    }

    @Test
    void withoutStatBlockAndTwin_isNotFound() {
        when(monsters.getVisible(BOOK_ID)).thenReturn(monster(BOOK_ID, null));
        when(statBlocks.findById(anyInt())).thenReturn(Optional.empty());

        assertThrows(NotFoundException.class, () -> interactor.of(BOOK_ID));
    }

    private static Monster monster(int id, Integer officialRefId) {
        final Monster monster = new Monster();
        monster.setId(id);
        monster.setOfficialRefId(officialRefId);
        return monster;
    }

    private static MonsterStatBlock block(int monsterId) {
        final MonsterStatBlock block = new MonsterStatBlock();
        block.setMonsterId(monsterId);
        return block;
    }
}
