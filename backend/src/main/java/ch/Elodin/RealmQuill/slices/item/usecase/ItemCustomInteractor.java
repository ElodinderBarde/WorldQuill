package ch.Elodin.RealmQuill.slices.item.usecase;

import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import ch.Elodin.RealmQuill.slices.item.entity.EnumRarity;
import ch.Elodin.RealmQuill.slices.item.entity.Item;
import ch.Elodin.RealmQuill.slices.item.entity.UserItemCustom;
import ch.Elodin.RealmQuill.slices.item.usecase.model.ItemCustoms;
import ch.Elodin.RealmQuill.slices.item.usecase.model.ItemPrices;
import ch.Elodin.RealmQuill.slices.item.usecase.model.ItemView;

import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.Objects;
import java.util.function.Consumer;
import java.util.stream.Collectors;

/**
 * Own name, own rarity and private note of each user for a catalog item. The catalog stays unchanged for all other
 * users; a reset brings back the catalog values.
 */
public class ItemCustomInteractor {

    static final int MAX_NAME_LENGTH = 255;
    static final int MAX_NOTE_LENGTH = 4000;

    private final ItemInteractor items;
    private final UserItemCustomGateway customs;
    private final CurrentUserGateway currentUser;

    public ItemCustomInteractor(ItemInteractor items, UserItemCustomGateway customs, CurrentUserGateway currentUser) {
        this.items = items;
        this.customs = customs;
        this.currentUser = currentUser;
    }

    /** The own values of the current user. */
    public ItemCustoms ownCustoms() {
        return new ItemCustoms(customs.findAll().stream().collect(Collectors.toMap(UserItemCustom::getItemId,
                custom -> new ItemCustoms.Custom(custom.getItemName(), custom.getRarity(), custom.getNote()))));
    }

    /** How the catalog looks for the current user: his prices, his names, rarities and notes, his id for the origin. */
    public ItemView viewWith(ItemPrices prices) {
        return new ItemView(prices, ownCustoms(), currentUser.currentUser().getId());
    }

    /**
     * Own name and rarity of the current user. Empty or the catalog value: the catalog value applies. The rarity
     * must be a known rarity (catalog or rule list), so that the filter finds the item.
     */
    @Transactional
    public Item customize(int itemId, String name, String rarity) {
        final Item item = items.getReadable(itemId);
        final String ownName = differentOrNull(name, item.getItemName());
        if (ownName != null && ownName.length() > MAX_NAME_LENGTH) {
            throw new IllegalArgumentException("Der Name ist zu lang (höchstens " + MAX_NAME_LENGTH + " Zeichen).");
        }
        final String ownRarity = differentOrNull(rarity, item.getRarity());
        if (ownRarity != null && !isKnownRarity(ownRarity)) {
            throw new IllegalArgumentException("Unbekannte Seltenheit: " + ownRarity);
        }
        change(itemId, custom -> custom.customize(ownName, ownRarity));
        return item;
    }

    /** Removes own name and rarity: the catalog values apply again. The note stays. */
    @Transactional
    public Item reset(int itemId) {
        final Item item = items.getReadable(itemId);
        change(itemId, custom -> custom.customize(null, null));
        return item;
    }

    /** Private note of the current user; empty removes it. */
    @Transactional
    public Item changeNote(int itemId, String note) {
        final Item item = items.getReadable(itemId);
        final String text = blankToNull(note);
        if (text != null && text.length() > MAX_NOTE_LENGTH) {
            throw new IllegalArgumentException("Die Notiz ist zu lang (höchstens " + MAX_NOTE_LENGTH + " Zeichen).");
        }
        change(itemId, custom -> custom.changeNote(text));
        return item;
    }

    // A row without values goes; a new row without values is not stored.
    private void change(int itemId, Consumer<UserItemCustom> change) {
        final UserItemCustom custom = customs.findByItemId(itemId).orElseGet(() -> new UserItemCustom(itemId));
        change.accept(custom);
        if (!custom.isEmpty()) {
            customs.save(custom);
        } else if (custom.getId() != null) {
            customs.delete(custom);
        }
    }

    private boolean isKnownRarity(String rarity) {
        return items.getAllRarities().contains(rarity)
                || Arrays.stream(EnumRarity.values()).anyMatch(known -> known.getKey().equals(rarity));
    }

    private static String differentOrNull(String value, String catalogValue) {
        final String text = blankToNull(value);
        return Objects.equals(text, catalogValue) ? null : text;
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
