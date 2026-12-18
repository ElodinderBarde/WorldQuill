package ch.Elodin.RealmQuill.slices.shop.usecase;

import ch.Elodin.RealmQuill.core.usecase.notes.EntityNoteUpdater;
import ch.Elodin.RealmQuill.slices.shop.entity.Shop;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collection;
import java.util.List;
import java.util.Objects;

/**
 * Deletes shops (one from the shop list or many at once). Every action works only on shops of the current user.
 * The NPCs of a shop stay: they lose the workplace or the customer role.
 */
@Service
public class ShopRemovalInteractor {

    private final ShopGateway shopGateway;
    private final ShopRemovalStore removalStore;
    private final EntityNoteUpdater noteUpdater;
    private final List<ShopRemovalListener> removalListeners;

    public ShopRemovalInteractor(ShopGateway shopGateway, ShopRemovalStore removalStore, EntityNoteUpdater noteUpdater,
                                 List<ShopRemovalListener> removalListeners) {
        this.shopGateway = shopGateway;
        this.removalStore = removalStore;
        this.noteUpdater = noteUpdater;
        this.removalListeners = removalListeners;
    }

    /** Deletes one shop. Returns false when the shop does not exist or belongs to another user. */
    @Transactional
    public boolean removeOne(int shopId) {
        return remove(List.of(shopId)) > 0;
    }

    /** Deletes the given shops; ids of other users are ignored. Returns the number of deleted shops. */
    @Transactional
    public int remove(Collection<Integer> shopIds) {
        final List<Integer> wantedIds = shopIds.stream().filter(Objects::nonNull).distinct().toList();
        final List<Shop> shops = wantedIds.isEmpty() ? List.of() : shopGateway.findOwn(wantedIds);
        if (shops.isEmpty()) {
            return 0;
        }
        shops.forEach(shop -> removalListeners.forEach(listener -> listener.beforeShopRemoved(shop.getShopId())));
        // The shop rows go with plain SQL, so the loaded shops must stay unchanged (see EntityNoteUpdater.removeNoteOnly).
        shops.stream().filter(shop -> shop.getNoteId() != null).forEach(noteUpdater::removeNoteOnly);
        removalStore.removeAll(shops.stream().map(Shop::getShopId).toList());
        return shops.size();
    }
}
