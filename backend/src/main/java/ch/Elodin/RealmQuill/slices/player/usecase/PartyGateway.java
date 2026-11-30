package ch.Elodin.RealmQuill.slices.player.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.player.entity.Party;

import java.util.List;

public interface PartyGateway extends EntityGateway<Party, Long> {

    List<Party> findAllOrderedByName();
}
