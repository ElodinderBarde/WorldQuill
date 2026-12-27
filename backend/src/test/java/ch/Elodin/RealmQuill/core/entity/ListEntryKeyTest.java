package ch.Elodin.RealmQuill.core.entity;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;

class ListEntryKeyTest {

    @Test
    void caseAndSpacesDoNotCount() {
        assertEquals(ListEntryKey.of("Anna Maria"), ListEntryKey.of("  anna   MARIA "));
    }

    @Test
    void contextKeepsEntriesApart() {
        final int human = 1;
        final int elf = 2;
        assertNotEquals(ListEntryKey.of("Anna", human), ListEntryKey.of("Anna", elf));
        assertEquals(ListEntryKey.of("Anna", human), ListEntryKey.of("anna", human));
    }

    @Test
    void noTextGivesAnEmptyKey() {
        assertEquals("", ListEntryKey.of("  ", 1));
        assertEquals("", ListEntryKey.of(null));
    }
}
