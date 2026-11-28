package ch.Elodin.RealmQuill.slices.player.entity;

import org.junit.jupiter.api.Test;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class DndBeyondLinkTest {

    @Test
    void characterLink_givesIdAndCanonicalUrl() {
        final Optional<DndBeyondLink> link = DndBeyondLink.parse(" https://www.dndbeyond.com/characters/104993139/builder ");

        assertEquals(104993139L, link.orElseThrow().characterId());
        assertEquals("https://www.dndbeyond.com/characters/104993139", link.orElseThrow().canonicalUrl());
    }

    @Test
    void profileLink_isAccepted() {
        assertEquals(42L, DndBeyondLink.parse("https://dndbeyond.com/profile/someone/characters/42").orElseThrow().characterId());
    }

    @Test
    void otherHostsAndPaths_areRejected() {
        assertTrue(DndBeyondLink.parse("https://evil.example/characters/42").isEmpty());
        assertTrue(DndBeyondLink.parse("https://dndbeyond.com.evil.example/characters/42").isEmpty());
        assertTrue(DndBeyondLink.parse("https://www.dndbeyond.com/monsters/42").isEmpty());
        assertTrue(DndBeyondLink.parse("keine url").isEmpty());
        assertTrue(DndBeyondLink.parse(null).isEmpty());
    }
}
