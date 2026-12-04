package ch.Elodin.RealmQuill.slices.monster.entity;

import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;

class MonsterSourcePagesTest {

    private static final int FIRST = 12;
    private static final int SECOND = 13;

    @Test
    void sourcePages_ascendingEachOnce_withoutEmptyOrInvalidPages() {
        final Monster monster = new Monster();
        monster.setPage1(SECOND);
        monster.setPage2(FIRST);
        monster.setPage3(SECOND);

        assertEquals(List.of(FIRST, SECOND), monster.sourcePages());
    }

    @Test
    void sourcePages_ignoresNullAndZero() {
        final Monster monster = new Monster();
        monster.setPage1(0);
        monster.setPage3(FIRST);

        assertEquals(List.of(FIRST), monster.sourcePages());
        assertEquals(List.of(), new Monster().sourcePages());
    }
}
