package ch.Elodin.RealmQuill.slices.clan.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.clan.entity.Clan;

import java.util.List;
import java.util.Optional;

public interface ClanGateway extends EntityGateway<Clan, Integer> {

    Optional<Clan> findByClan(String clanName);

    List<String> findAllClanNames();

    List<Clan> findAllFamilienclans();

    List<Clan> findAllNonFamilienclans();
}
