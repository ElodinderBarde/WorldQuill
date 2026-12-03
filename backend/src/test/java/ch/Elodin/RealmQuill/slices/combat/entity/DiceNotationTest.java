package ch.Elodin.RealmQuill.slices.combat.entity;

import org.junit.jupiter.api.Test;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;

class DiceNotationTest {

    private static String normal(String text) {
        return DiceNotation.parse(text).map(DiceNotation::text).orElse("ungueltig");
    }

    @Test
    void validNotationsGetTheNormalForm() {
        assertEquals("2d8+4", normal("2d8+4"));
        assertEquals("2d8+4", normal(" 2 W 8 + 4 "));
        assertEquals("3d6", normal("3d6"));
        assertEquals("3d6", normal("3d6+0"));
        assertEquals("1d4-1", normal("1D4 - 1"));
        assertEquals("11", normal("11"));
        assertEquals(new DiceNotation(2, 8, 4), DiceNotation.parse("2d8+4").orElseThrow());
    }

    @Test
    void invalidNotationsAreRefused() {
        assertEquals(Optional.empty(), DiceNotation.parse(null));
        assertEquals(Optional.empty(), DiceNotation.parse(""));
        assertEquals(Optional.empty(), DiceNotation.parse("0"));
        assertEquals(Optional.empty(), DiceNotation.parse("0d8"));
        assertEquals(Optional.empty(), DiceNotation.parse("2d1"));
        assertEquals(Optional.empty(), DiceNotation.parse("101d6"));
        assertEquals(Optional.empty(), DiceNotation.parse("2d8+"));
        assertEquals(Optional.empty(), DiceNotation.parse("d8"));
        assertEquals(Optional.empty(), DiceNotation.parse("2d8*2"));
        assertEquals(Optional.empty(), DiceNotation.parse("-5"));
    }
}
