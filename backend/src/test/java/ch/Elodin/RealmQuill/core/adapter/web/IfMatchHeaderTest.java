package ch.Elodin.RealmQuill.core.adapter.web;

import ch.Elodin.RealmQuill.core.usecase.ExpectedVersion;
import ch.Elodin.RealmQuill.core.usecase.exception.VersionConflictException;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class IfMatchHeaderTest {

    private static final long VERSION = 3L;
    private static final long OTHER_VERSION = 4L;

    @Test
    void missingHeaderMeansNoCheck() {
        assertEquals(ExpectedVersion.NONE, IfMatchHeader.parse(null));
        assertEquals(ExpectedVersion.NONE, IfMatchHeader.parse(" "));
        assertEquals(ExpectedVersion.NONE, IfMatchHeader.parse("*"));
    }

    @Test
    void readsEntityTagWeakTagAndBareNumber() {
        assertEquals(ExpectedVersion.of(VERSION), IfMatchHeader.parse("\"3\""));
        assertEquals(ExpectedVersion.of(VERSION), IfMatchHeader.parse("W/\"3\""));
        assertEquals(ExpectedVersion.of(VERSION), IfMatchHeader.parse(" 3 "));
    }

    @Test
    void refusesSeveralOrForeignTags() {
        assertThrows(IllegalArgumentException.class, () -> IfMatchHeader.parse("\"3\", \"4\""));
        assertThrows(IllegalArgumentException.class, () -> IfMatchHeader.parse("\"abc\""));
        assertThrows(IllegalArgumentException.class, () -> IfMatchHeader.parse("\""));
    }

    @Test
    void noneAcceptsEveryVersion() {
        assertDoesNotThrow(() -> ExpectedVersion.NONE.verify("NPC", 1, OTHER_VERSION));
    }

    @Test
    void differentVersionIsAConflict() {
        assertThrows(VersionConflictException.class, () -> ExpectedVersion.of(VERSION).verify("NPC", 1, OTHER_VERSION));
        assertDoesNotThrow(() -> ExpectedVersion.of(VERSION).verify("NPC", 1, VERSION));
    }
}
