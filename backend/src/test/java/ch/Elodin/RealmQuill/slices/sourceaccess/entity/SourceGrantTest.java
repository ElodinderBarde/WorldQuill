package ch.Elodin.RealmQuill.slices.sourceaccess.entity;

import ch.Elodin.RealmQuill.core.entity.OfficialRules;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class SourceGrantTest {

    @Test
    void ownCreationsWithoutSourceAreAlwaysVisible() {
        final SourceGrant nothing = SourceGrant.of(List.of(), List.of());

        assertTrue(nothing.allows(null));
        assertTrue(nothing.allows("  "));
        assertFalse(nothing.allows("Monster Manual"));
    }

    @Test
    void ownSourceEigene_isVisibleWithoutGrant() {
        final SourceGrant nothing = SourceGrant.of(List.of(), List.of());

        assertTrue(nothing.allows(SourceGrant.OWN_CREATIONS));
        assertTrue(nothing.allows(" eigene "));
        assertFalse(nothing.allows("Eigene Bücher"));
    }

    @Test
    void officialRules_areVisibleWithoutGrant() {
        final SourceGrant nothing = SourceGrant.of(List.of(), List.of());

        assertTrue(nothing.allows(OfficialRules.SOURCE_NAME));
        assertTrue(nothing.allows(" " + OfficialRules.SOURCE_NAME.toUpperCase() + " "));
        assertFalse(nothing.allows("Offizielle Grundregeln"));
    }

    @Test
    void grantedAndPublicSources_ignoreCaseAndOuterSpaces() {
        final SourceGrant grant = SourceGrant.of(List.of(" monster manual "), List.of("Homebrew"));

        assertTrue(grant.allows("Monster Manual"));
        assertTrue(grant.allows("HOMEBREW"));
        assertFalse(grant.allows("Dungeon Master's Guide"));
    }

    @Test
    void starGrantsEverything() {
        assertTrue(SourceGrant.of(List.of(SourceGrant.ALL_SOURCES), List.of()).allows("Volo's Guide"));
        assertTrue(SourceGrant.everything().allows("Monster Manual"));
    }
}
