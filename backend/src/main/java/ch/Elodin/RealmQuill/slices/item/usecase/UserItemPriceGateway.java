package ch.Elodin.RealmQuill.slices.item.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.item.entity.UserItemPrice;

import java.util.Optional;

/** Own prices of the current user (the tenant restricts every query, also findAll). */
public interface UserItemPriceGateway extends EntityGateway<UserItemPrice, Long> {

    Optional<UserItemPrice> findByItemId(int itemId);
}
