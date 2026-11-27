package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.world.entity.Location;

import java.util.List;

public interface LocationGateway extends EntityGateway<Location, Integer> {

    List<Location> findByCampaignId(int campaignId);
}
