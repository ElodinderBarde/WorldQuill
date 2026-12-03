package ch.Elodin.RealmQuill.slices.player.usecase;

import ch.Elodin.RealmQuill.core.usecase.gamelog.GameLog;
import ch.Elodin.RealmQuill.core.usecase.gamelog.GameLogKind;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.item.entity.Item;
import ch.Elodin.RealmQuill.slices.player.entity.InventoryItem;
import ch.Elodin.RealmQuill.slices.player.entity.Party;
import ch.Elodin.RealmQuill.slices.player.entity.PlayerCharacter;
import ch.Elodin.RealmQuill.slices.player.usecase.model.InventoryItemDTO;
import ch.Elodin.RealmQuill.slices.player.usecase.model.InventoryRequest;

import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

/** Inventory of a character or of a party: add (catalog item or free text), change the quantity, give away. */
public class InventoryInteractor {

    static final int MAX_TEXT_LENGTH = 100;

    private final InventoryItemGateway inventoryGateway;
    private final PlayerCharacterGateway characterGateway;
    private final PartyGateway partyGateway;
    private final EntityGatewayCatalog catalog;
    private final GameLog gameLog;

    public InventoryInteractor(InventoryItemGateway inventoryGateway, PlayerCharacterGateway characterGateway,
                               PartyGateway partyGateway, EntityGatewayCatalog catalog, GameLog gameLog) {
        this.inventoryGateway = inventoryGateway;
        this.characterGateway = characterGateway;
        this.partyGateway = partyGateway;
        this.catalog = catalog;
        this.gameLog = gameLog;
    }

    @Transactional(readOnly = true)
    public List<InventoryItemDTO> ofCharacter(long characterId) {
        characterGateway.getById(characterId);
        return inventoryGateway.findByPlayerCharacterId(characterId).stream().map(InventoryInteractor::toDto).toList();
    }

    @Transactional(readOnly = true)
    public List<InventoryItemDTO> ofParty(long partyId) {
        partyGateway.getById(partyId);
        return inventoryGateway.findByPartyId(partyId).stream().map(InventoryInteractor::toDto).toList();
    }

    @Transactional
    public InventoryItemDTO add(InventoryRequest request) {
        final int quantity = request.quantity() == null ? 1 : request.quantity();
        if (quantity <= 0) {
            throw new IllegalArgumentException("Die Menge muss groesser als 0 sein.");
        }
        final Holder holder = holderOf(request.playerCharacterId(), request.partyId());
        final Item item = request.itemId() == null ? null : catalog.<Item, Integer>findById(Item.class, request.itemId())
                .orElseThrow(() -> new IllegalArgumentException("Item nicht gefunden: " + request.itemId()));
        final String customName = item == null ? requiredText(request.customName()) : null;

        final Optional<InventoryItem> sameItem = item == null ? Optional.empty() : holder.entries(inventoryGateway).stream()
                .filter(entry -> entry.getItem() != null && entry.getItem().getId() == item.getId())
                .findFirst();
        final InventoryItem entry = sameItem.orElseGet(() -> holder.newEntry(item, customName));
        entry.setQuantity(sameItem.isPresent() ? entry.getQuantity() + quantity : quantity);
        if (request.note() != null && !request.note().isBlank()) {
            entry.setNote(request.note().trim());
        }
        return toDto(inventoryGateway.save(entry));
    }

    /** Quantity 0 removes the entry. */
    @Transactional
    public Optional<InventoryItemDTO> changeQuantity(long entryId, int quantity) {
        if (quantity < 0) {
            throw new IllegalArgumentException("Die Menge darf nicht negativ sein.");
        }
        final InventoryItem entry = inventoryGateway.getById(entryId);
        if (quantity == 0) {
            inventoryGateway.delete(entry);
            return Optional.empty();
        }
        entry.setQuantity(quantity);
        return Optional.of(toDto(inventoryGateway.save(entry)));
    }

    /** Gives the whole entry to another holder (character to party and back, or to another character). */
    @Transactional
    public InventoryItemDTO move(long entryId, Long playerCharacterId, Long partyId) {
        return move(entryId, playerCharacterId, partyId, null);
    }

    /**
     * Gives a part of the stack or the whole stack to another holder. The same catalog item of the holder takes
     * the amount (one stack per catalog item, as with add). The rest stays with the old holder.
     *
     * @param quantity null: the whole stack
     * @return the entry of the new holder
     */
    @Transactional
    public InventoryItemDTO move(long entryId, Long playerCharacterId, Long partyId, Integer quantity) {
        final InventoryItem entry = inventoryGateway.getById(entryId);
        final Holder holder = holderOf(playerCharacterId, partyId);
        final int amount = quantity == null ? entry.getQuantity() : quantity;
        if (amount <= 0 || amount > entry.getQuantity()) {
            throw new IllegalArgumentException("Die Menge muss zwischen 1 und " + entry.getQuantity() + " liegen.");
        }
        gameLog.record(GameLogKind.ITEM_TRANSFER,
                entry.displayName() + " ×" + amount + " von " + holderName(entry) + " an " + holder.name(), null);
        final Optional<InventoryItem> sameItem = entry.getItem() == null ? Optional.empty() : holder.entries(inventoryGateway).stream()
                .filter(other -> other.getItem() != null && other.getItem().getId() == entry.getItem().getId())
                .filter(other -> other != entry)
                .findFirst();
        if (sameItem.isEmpty() && amount == entry.getQuantity()) {
            entry.setPlayerCharacter(holder.character());
            entry.setParty(holder.party());
            return toDto(inventoryGateway.save(entry));
        }
        final InventoryItem target = sameItem.orElseGet(() -> {
            final InventoryItem copy = holder.newEntry(entry.getItem(), entry.getCustomName());
            copy.setNote(entry.getNote());
            copy.setQuantity(0);
            return copy;
        });
        target.setQuantity(target.getQuantity() + amount);
        final InventoryItem saved = inventoryGateway.save(target);
        if (amount == entry.getQuantity()) {
            inventoryGateway.delete(entry);
        } else {
            entry.setQuantity(entry.getQuantity() - amount);
            inventoryGateway.save(entry);
        }
        return toDto(saved);
    }

    @Transactional
    public void delete(long entryId) {
        inventoryGateway.delete(inventoryGateway.getById(entryId));
    }

    private Holder holderOf(Long characterId, Long partyId) {
        if ((characterId == null) == (partyId == null)) {
            throw new IllegalArgumentException("Ein Eintrag gehoert genau einem Spieler oder einer Party.");
        }
        return characterId != null
                ? new Holder(characterGateway.getById(characterId), null)
                : new Holder(null, partyGateway.getById(partyId));
    }

    private static String requiredText(String text) {
        final String trimmed = text == null ? "" : text.trim();
        if (trimmed.isEmpty() || trimmed.length() > MAX_TEXT_LENGTH) {
            throw new IllegalArgumentException("Ohne Item aus dem Katalog braucht der Eintrag einen Namen (1 bis "
                    + MAX_TEXT_LENGTH + " Zeichen).");
        }
        return trimmed;
    }

    private static InventoryItemDTO toDto(InventoryItem entry) {
        final Item item = entry.getItem();
        return new InventoryItemDTO(entry.getId(), item == null ? null : item.getId(), entry.displayName(),
                item == null ? null : item.getItemType(), item == null ? null : item.getRarity(), entry.getQuantity(),
                entry.getNote());
    }

    private static String holderName(InventoryItem entry) {
        return new Holder(entry.getPlayerCharacter(), entry.getParty()).name();
    }

    /** Character or party (exactly one is set). */
    private record Holder(PlayerCharacter character, Party party) {

        String name() {
            if (character != null) {
                return character.noteTitle();
            }
            return party == null ? "niemand" : "Gruppe " + party.getName();
        }

        List<InventoryItem> entries(InventoryItemGateway gateway) {
            return character != null ? gateway.findByPlayerCharacterId(character.getId()) : gateway.findByPartyId(party.getId());
        }

        InventoryItem newEntry(Item item, String customName) {
            final InventoryItem entry = new InventoryItem();
            entry.setPlayerCharacter(character);
            entry.setParty(party);
            entry.setItem(item);
            entry.setCustomName(customName);
            return entry;
        }
    }
}
