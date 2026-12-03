package ch.Elodin.RealmQuill.slices.reputation.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.reputation.entity.RelationGraphPosition;

import java.util.Optional;

public interface RelationGraphPositionGateway extends EntityGateway<RelationGraphPosition, Integer> {

    Optional<RelationGraphPosition> findByClan(int clanId);

    Optional<RelationGraphPosition> findByFaction(int factionId);
}
