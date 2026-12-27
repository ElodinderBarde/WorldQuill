package ch.Elodin.RealmQuill.slices.player.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.player.entity.ActionKind;
import ch.Elodin.RealmQuill.slices.player.entity.ImportSource;
import ch.Elodin.RealmQuill.slices.player.entity.PlayerCharacter;
import ch.Elodin.RealmQuill.slices.player.entity.PlayerCharacterAction;
import ch.Elodin.RealmQuill.slices.player.entity.SheetField;
import ch.Elodin.RealmQuill.slices.player.usecase.model.request.AbilityRequest;
import ch.Elodin.RealmQuill.slices.player.usecase.model.request.CharacterSheetRequest;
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
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class PlayerCharacterSheetInteractorTest {

    private static final Instant NOW = Instant.parse("2026-12-27T10:00:00Z");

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
        @Override public Optional<PlayerCharacter> findBySourceUrl(String url) { return Optional.empty(); }
        @Override public Optional<PlayerCharacter> findByImportSourceAndCharacterName(ImportSource source, String name) {
            return Optional.empty();
        }
        @Override public List<PlayerCharacter> findAll() { return rows; }
        @Override public Optional<PlayerCharacter> findById(Long id) {
            return rows.stream().filter(row -> id.equals(row.getId())).findFirst();
        }
        @Override public PlayerCharacter save(PlayerCharacter entity) {
            if (!rows.contains(entity)) { entity.setId((long) rows.size() + 1); rows.add(entity); }
            // Ids of new abilities, as the database gives them.
            entity.getActions().forEach(action -> {
                if (action.getId() == null) { action.setId((long) action.getPosition() + 100); }
            });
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
    private final PlayerCharacterSheetInteractor interactor = new PlayerCharacterSheetInteractor(characters,
            new LookupNameResolver(catalog, new CharacterNameAliases(Map.of())), Clock.fixed(NOW, ZoneOffset.UTC));

    private static CharacterSheetRequest sheet(String ruleSystem, Integer maxHitPoints, List<SheetField> fields) {
        return new CharacterSheetRequest("Shepard", " Anna ", ruleSystem, null, null, null, null, null, 3, null, null,
                maxHitPoints, null, null, null, null, null, null, fields);
    }

    @Test
    void create_storesAManualCharacterWithItsFreeSheet() {
        final PlayerCharacter character = interactor.create(sheet(" Mass Effect ", 20,
                List.of(new SheetField("Werte", "Biotik", "4"), new SheetField("Werte", "Bonus", "= Biotik * 2"))));

        assertEquals(ImportSource.MANUAL, character.getImportSource());
        assertEquals("Mass Effect", character.getRuleSystem());
        assertEquals("Anna", character.getPlayerName());
        assertEquals(10, character.getStrength());
        assertEquals(20, character.getCurrentHitPoints());
        assertEquals(NOW, character.getImportedAt());
        assertEquals("= Biotik * 2", character.getSheetFields().get(1).value());
    }

    @Test
    void create_rejectsTheSameFieldNameTwice() {
        assertThrows(IllegalArgumentException.class, () -> interactor.create(sheet(null, null,
                List.of(new SheetField("", "Mut", "1"), new SheetField("", "mut", "2")))));
    }

    @Test
    void updateSheet_keepsTheCurrentHitPointsBelowTheNewMaximum() {
        final PlayerCharacter character = interactor.create(sheet(null, 30, List.of()));
        character.setCurrentHitPoints(25);

        interactor.updateSheet(character.getId(), sheet("", 20, List.of()));

        assertEquals(20, character.getCurrentHitPoints());
        assertNull(character.getRuleSystem());
    }

    @Test
    void addAbility_isCustomAndKeepsTheRuleReference() {
        final PlayerCharacter character = interactor.create(sheet(null, null, List.of()));

        interactor.addAbility(character.getId(), new AbilityRequest("spell", "Feuerball", null, "spell:12", null, "8d6", "fire"));

        final PlayerCharacterAction ability = character.getActions().get(0);
        assertTrue(ability.isCustom());
        assertEquals(ActionKind.SPELL, ability.getKind());
        assertEquals("spell:12", ability.getRuleRef());
        assertThrows(IllegalArgumentException.class, () -> interactor.addAbility(character.getId(),
                new AbilityRequest(null, "X", null, "monster:1", null, null, null)));
        assertThrows(IllegalArgumentException.class, () -> interactor.addAbility(character.getId(),
                new AbilityRequest(null, " ", null, null, null, null, null)));
    }

    @Test
    void addAbility_refusesANameThatIsAlreadyOnTheSheet() {
        final PlayerCharacter character = interactor.create(sheet(null, null, List.of()));
        interactor.addAbility(character.getId(), new AbilityRequest(null, "Kampfrausch", null, null, null, null, null));

        assertThrows(IllegalArgumentException.class, () -> interactor.addAbility(character.getId(),
                new AbilityRequest("feature", " kampfrausch ", null, null, null, null, null)));
        assertEquals(1, character.getActions().size());
    }

    @Test
    void updateAbility_changesOnlyTheDescriptionOfAnImportedEntry() {
        final PlayerCharacter character = interactor.create(sheet(null, null, List.of()));
        final PlayerCharacterAction imported = new PlayerCharacterAction();
        imported.setKind(ActionKind.ACTION);
        imported.setName("Rage");
        character.addAction(imported);
        imported.setId(7L);

        interactor.updateAbility(character.getId(), 7L, new AbilityRequest("SPELL", "Anders", "Eigener Text", null, null, null, null));

        assertEquals("Rage", imported.getName());
        assertEquals(ActionKind.ACTION, imported.getKind());
        assertEquals("Eigener Text", imported.getDescription());
        assertFalse(imported.isCustom());
    }

    @Test
    void removeAbility_renumbersTheRest() {
        final PlayerCharacter character = interactor.create(sheet(null, null, List.of()));
        interactor.addAbility(character.getId(), new AbilityRequest(null, "Eins", null, null, null, null, null));
        interactor.addAbility(character.getId(), new AbilityRequest(null, "Zwei", null, null, null, null, null));
        final long first = character.getActions().get(0).getId();

        interactor.removeAbility(character.getId(), first);

        assertEquals(1, character.getActions().size());
        assertEquals(0, character.getActions().get(0).getPosition());
        assertThrows(NotFoundException.class, () -> interactor.removeAbility(character.getId(), first));
    }
}
