package ch.Elodin.RealmQuill.slices.player.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.NpcClass;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Race;
import ch.Elodin.RealmQuill.slices.player.entity.ActionKind;
import ch.Elodin.RealmQuill.slices.player.entity.DndBeyondLink;
import ch.Elodin.RealmQuill.slices.player.entity.ImportSource;
import ch.Elodin.RealmQuill.slices.player.entity.PlayerCharacter;
import ch.Elodin.RealmQuill.slices.player.usecase.model.AbilityScores;
import ch.Elodin.RealmQuill.slices.player.usecase.model.ImportedAction;
import ch.Elodin.RealmQuill.slices.player.usecase.model.ImportedCharacter;
import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;

class PlayerCharacterImportInteractorTest {

    private static final Instant NOW = Instant.parse("2026-11-27T18:00:00Z");

    /** Lookup tables and characters in memory. */
    private static final class InMemory<T> implements EntityGateway<T, Integer> {
        final List<T> rows = new ArrayList<>();
        @Override public List<T> findAll() { return rows; }
        @Override public Optional<T> findById(Integer id) { return Optional.empty(); }
        @Override public T save(T entity) { if (!rows.contains(entity)) { rows.add(entity); } return entity; }
        @Override public void delete(T entity) { rows.remove(entity); }
        @Override public void deleteById(Integer id) { }
        @Override public String entityName() { return "Test"; }
    }

    private static final class InMemoryCharacters implements PlayerCharacterGateway {
        final List<PlayerCharacter> rows = new ArrayList<>();
        @Override public List<PlayerCharacter> findAllOrderedByName() { return rows; }
        @Override public Optional<PlayerCharacter> findBySourceUrl(String url) {
            return rows.stream().filter(row -> url.equals(row.getSourceUrl())).findFirst();
        }
        @Override public Optional<PlayerCharacter> findByImportSourceAndCharacterName(ImportSource source, String name) {
            return rows.stream().filter(row -> row.getImportSource() == source && name.equals(row.getCharacterName())).findFirst();
        }
        @Override public List<PlayerCharacter> findAll() { return rows; }
        @Override public Optional<PlayerCharacter> findById(Long id) {
            return rows.stream().filter(row -> id.equals(row.getId())).findFirst();
        }
        @Override public PlayerCharacter save(PlayerCharacter entity) {
            if (!rows.contains(entity)) { entity.setId((long) rows.size() + 1); rows.add(entity); }
            return entity;
        }
        @Override public void delete(PlayerCharacter entity) { rows.remove(entity); }
        @Override public void deleteById(Long id) { }
        @Override public String entityName() { return "PlayerCharacter"; }
    }

    private final Map<Class<?>, InMemory<?>> tables = new HashMap<>();
    private final EntityGatewayCatalog catalog = new EntityGatewayCatalog() {
        @Override
        @SuppressWarnings("unchecked")
        public <T, ID> EntityGateway<T, ID> gatewayFor(Class<T> type) {
            return (EntityGateway<T, ID>) tables.computeIfAbsent(type, key -> new InMemory<>());
        }
    };
    private final InMemoryCharacters characters = new InMemoryCharacters();
    private ImportedCharacter nextImport = imported("Elodin", 23, null);
    private DndBeyondLink lastLoadedLink;

    private final PlayerCharacterImportInteractor interactor = new PlayerCharacterImportInteractor(
            characters,
            pdf -> nextImport,
            link -> {
                lastLoadedLink = link;
                return nextImport;
            },
            new LookupNameResolver(catalog, new CharacterNameAliases(Map.of("race.variant-human", "Mensch"))),
            actions -> actions,
            Clock.fixed(NOW, ZoneOffset.UTC));

    @Test
    void pdfImport_mapsNamesToGermanLookupEntries() {
        final Race human = new Race();
        human.setRacename("Mensch");
        catalog.gatewayFor(Race.class).save(human);

        final PlayerCharacter character = interactor.importPdf(new byte[0]);

        assertSame(human, character.getRace());
        assertEquals("Bard", character.getNpcClass().getClassname());
        assertEquals(1, catalog.gatewayFor(NpcClass.class).findAll().size());
        assertEquals(23, character.getCurrentHitPoints());
        assertEquals(NOW, character.getImportedAt());
        assertEquals(List.of(ActionKind.ATTACK), character.getActions().stream().map(action -> action.getKind()).toList());
    }

    @Test
    void secondPdfImport_updatesTheCharacter_andKeepsTheCurrentHitPointsOfTheDm() {
        final PlayerCharacter first = interactor.importPdf(new byte[0]);
        first.setCurrentHitPoints(7);
        nextImport = imported("Elodin", 30, null);

        final PlayerCharacter second = interactor.importPdf(new byte[0]);

        assertSame(first, second);
        assertEquals(1, characters.rows.size());
        assertEquals(30, second.getMaxHitPoints());
        assertEquals(7, second.getCurrentHitPoints());
        assertEquals(1, second.getActions().size());
    }

    @Test
    void dndBeyondImport_keepsTheLink_andRefreshLoadsItAgain() {
        nextImport = imported("Elodin", 23, 18);
        final PlayerCharacter character = interactor.importFromDndBeyond("https://www.dndbeyond.com/characters/77");

        assertEquals("https://www.dndbeyond.com/characters/77", character.getSourceUrl());
        assertEquals(18, character.getCurrentHitPoints());

        nextImport = imported("Elodin", 25, 25);
        lastLoadedLink = null;
        final PlayerCharacter refreshed = interactor.refresh(character.getId());

        assertEquals(77L, lastLoadedLink.characterId());
        assertEquals(25, refreshed.getMaxHitPoints());
        assertEquals(1, characters.rows.size());
    }

    @Test
    void refreshOfPdfCharacter_andInvalidLink_areInputErrors() {
        final PlayerCharacter fromPdf = interactor.importPdf(new byte[0]);

        assertThrows(IllegalArgumentException.class, () -> interactor.refresh(fromPdf.getId()));
        assertThrows(IllegalArgumentException.class, () -> interactor.importFromDndBeyond("https://example.com/x"));
        assertNull(lastLoadedLink);
    }

    private static ImportedCharacter imported(String name, int maxHitPoints, Integer currentHitPoints) {
        return new ImportedCharacter(name, "spieler", "Variant Human", "Bard", null, 5, null, null, 25,
                new AbilityScores(10, 13, 8, 13, 14, 16), maxHitPoints, currentHitPoints, null, 12, 30, 2, 3, 13,
                List.of(new ImportedAction(ActionKind.ATTACK, "Dagger", 4, "1d4+1", null)), null);
    }
}
