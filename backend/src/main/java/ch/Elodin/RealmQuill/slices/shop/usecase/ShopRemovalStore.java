package ch.Elodin.RealmQuill.slices.shop.usecase;

import java.util.Collection;

/**
 * Port: deletes shops with the rows that point to them (staff and customer relations, stock, day routine targets,
 * map markers, publication links). The NPCs stay; they only lose the workplace.
 */
public interface ShopRemovalStore {

    /** The ids are already checked: they belong to the current user. */
    void removeAll(Collection<Integer> shopIds);
}
