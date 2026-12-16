package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.world.entity.OwnMapSymbol;

import java.util.Optional;

/** Own map symbols of the current user (the tenant restricts every query). */
public interface OwnMapSymbolGateway extends EntityGateway<OwnMapSymbol, Long> {

    Optional<OwnMapSymbol> findBySymbolKey(String symbolKey);
}
