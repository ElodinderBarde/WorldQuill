package ch.Elodin.RealmQuill.slices.player.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.item.entity.Item;
import ch.Elodin.RealmQuill.slices.player.entity.ImportSource;
import ch.Elodin.RealmQuill.slices.player.entity.InventoryItem;
import ch.Elodin.RealmQuill.slices.player.entity.Party;
import ch.Elodin.RealmQuill.slices.player.entity.PlayerCharacter;
import ch.Elodin.RealmQuill.slices.player.entity.Purse;
import ch.Elodin.RealmQuill.slices.player.usecase.model.InventoryRequest;
import ch.Elodin.RealmQuill.slices.player.usecase.model.PartyDTO;
import ch.Elodin.RealmQuill.slices.player.usecase.model.RefreshResult;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.function.Consumer;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class PartyAndInventoryTest {

    private final PartyGateway partyGateway = mock(PartyGateway.class);
    private final PlayerCharacterGateway characterGateway = mock(PlayerCharacterGateway.class);
    private final InventoryItemGateway inventoryGateway = mock(InventoryItemGateway.class);
    private final PlayerCharacterImportInteractor importInteractor = mock(PlayerCharacterImportInteractor.class);
    private final EntityGatewayCatalog catalog = mock(EntityGatewayCatalog.class);
    private final PartyInteractor parties = new PartyInteractor(partyGateway, characterGateway, importInteractor,
            Clock.fixed(Instant.parse("2026-11-27T12:00:00Z"), ZoneOffset.UTC),
            org.mockito.Mockito.mock(ch.Elodin.RealmQuill.core.usecase.notes.EntityNoteUpdater.class));
    private final InventoryInteractor inventory = new InventoryInteractor(inventoryGateway, characterGateway, partyGateway, catalog);

    private final Party heroes = party(1L, "Helden");
    private final PlayerCharacter adrex = character(10L, "Adrex", ImportSource.DNDBEYOND);
    private final PlayerCharacter mevir = character(11L, "Mevir", ImportSource.PDF);

    @BeforeEach
    @SuppressWarnings("unchecked")
    void setUp() {
        adrex.setParty(heroes);
        mevir.setParty(heroes);
        when(partyGateway.findAllOrderedByName()).thenReturn(List.of(heroes));
        when(partyGateway.getById(1L)).thenReturn(heroes);
        when(partyGateway.save(any())).thenAnswer(call -> call.getArgument(0));
        when(characterGateway.findAllOrderedByName()).thenReturn(List.of(adrex, mevir));
        when(characterGateway.getById(10L)).thenReturn(adrex);
        when(characterGateway.modify(anyLong(), any())).thenAnswer(call -> {
            final PlayerCharacter target = call.getArgument(0, Long.class) == 10L ? adrex : mevir;
            ((Consumer<PlayerCharacter>) call.getArgument(1)).accept(target);
            return target;
        });
        when(inventoryGateway.save(any())).thenAnswer(call -> call.getArgument(0));
    }

    @Test
    void activate_leavesExactlyOneActiveParty_andNullDeactivatesAll() {
        final Party rogues = party(2L, "Schurken");
        rogues.setActive(true);
        when(partyGateway.findAllOrderedByName()).thenReturn(List.of(heroes, rogues));

        parties.activate(1L);

        assertTrue(heroes.isActive());
        assertFalse(rogues.isActive());
        assertTrue(parties.getAll().getFirst().active());

        parties.activate(null);

        assertFalse(heroes.isActive());
        assertFalse(rogues.isActive());
    }

    @Test
    void partyListsItsMembers_andNamesAreUnique() {
        final PartyDTO dto = parties.getAll().getFirst();

        assertEquals(List.of("Adrex", "Mevir"), dto.members().stream().map(PartyDTO.Member::characterName).toList());
        assertThrows(IllegalArgumentException.class, () -> parties.create(" helden "));
        assertThrows(IllegalArgumentException.class, () -> parties.create("  "));
    }

    @Test
    void refreshOfParty_updatesLinkMembers_andReportsTheOthers() {
        final List<RefreshResult> results = parties.refreshAll(1L);

        verify(importInteractor).refresh(10L);
        assertTrue(results.get(0).ok());
        assertFalse(results.get(1).ok());
    }

    @Test
    void failingMember_doesNotStopTheParty() {
        when(importInteractor.refresh(10L)).thenThrow(new IllegalStateException("D&D Beyond antwortet nicht"));

        final List<RefreshResult> results = parties.refreshAll(1L);

        assertEquals("D&D Beyond antwortet nicht", results.getFirst().message());
        assertEquals(2, results.size());
    }

    @Test
    void deletingParty_keepsMembersWithoutParty() {
        parties.delete(1L);

        assertNull(adrex.getParty());
        verify(partyGateway).delete(heroes);
    }

    @Test
    void purseRejectsNegativeCoins() {
        assertThrows(IllegalArgumentException.class, () -> new Purse(0, -1, 0, 0, 0));
        assertEquals(1234L, new Purse(4, 3, 0, 2, 1).valueInCopper());
    }

    @Test
    void sameCatalogItem_addsUp_andFreeTextNeedsAName() {
        final Item rope = new Item();
        rope.setId(5);
        rope.setItemName("Seil");
        when(catalog.<Item, Integer>findById(Item.class, 5)).thenReturn(Optional.of(rope));
        final InventoryItem existing = new InventoryItem();
        existing.setItem(rope);
        existing.setPlayerCharacter(adrex);
        existing.setQuantity(2);
        when(inventoryGateway.findByPlayerCharacterId(10L)).thenReturn(new ArrayList<>(List.of(existing)));

        assertEquals(5, inventory.add(new InventoryRequest(10L, null, 5, null, 3, null)).quantity());
        assertThrows(IllegalArgumentException.class, () -> inventory.add(new InventoryRequest(10L, null, null, " ", 1, null)));
        assertThrows(IllegalArgumentException.class, () -> inventory.add(new InventoryRequest(10L, 1L, 5, null, 1, null)));
        assertThrows(IllegalArgumentException.class, () -> inventory.add(new InventoryRequest(10L, null, 5, null, 0, null)));
    }

    @Test
    void freeTextEntryOfParty() {
        when(inventoryGateway.findByPartyId(1L)).thenReturn(List.of());

        inventory.add(new InventoryRequest(null, 1L, null, " Brief des Barons ", null, "versiegelt"));

        final ArgumentCaptor<InventoryItem> saved = ArgumentCaptor.forClass(InventoryItem.class);
        verify(inventoryGateway).save(saved.capture());
        assertEquals("Brief des Barons", saved.getValue().displayName());
        assertEquals(heroes, saved.getValue().getParty());
        assertEquals(1, saved.getValue().getQuantity());
    }

    private static Party party(Long id, String name) {
        final Party party = new Party(name, Instant.EPOCH);
        party.setId(id);
        return party;
    }

    private static PlayerCharacter character(Long id, String name, ImportSource source) {
        final PlayerCharacter character = new PlayerCharacter();
        character.setId(id);
        character.setCharacterName(name);
        character.setImportSource(source);
        return character;
    }
}
