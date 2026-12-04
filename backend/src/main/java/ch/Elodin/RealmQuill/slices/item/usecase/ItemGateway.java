package ch.Elodin.RealmQuill.slices.item.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.item.entity.Item;

import java.util.List;

public interface ItemGateway extends EntityGateway<Item, Integer> {

    List<String> findDistinctSourceBooks();

    /** Items from the official rules file (srd_key set). */
    List<Item> findOfficial();

    /** Book items that point to an official twin (official_ref_id set). */
    List<Item> findLinkedToOfficial();
}
