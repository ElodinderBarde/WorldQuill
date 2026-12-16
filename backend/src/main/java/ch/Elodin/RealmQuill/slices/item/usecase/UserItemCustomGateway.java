package ch.Elodin.RealmQuill.slices.item.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.item.entity.UserItemCustom;

import java.util.Optional;

/** Own names, rarities and notes of the current user (the tenant restricts every query, also findAll). */
public interface UserItemCustomGateway extends EntityGateway<UserItemCustom, Long> {

    Optional<UserItemCustom> findByItemId(int itemId);
}
