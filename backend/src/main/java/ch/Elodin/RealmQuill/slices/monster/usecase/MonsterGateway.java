package ch.Elodin.RealmQuill.slices.monster.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.monster.entity.Monster;

import java.util.List;

public interface MonsterGateway extends EntityGateway<Monster, Integer> {

    List<Monster> findByChallengeRating(Double challengeRating);

    List<Monster> findByKeywordContaining(String keyword);

    List<Monster> findByNameContainingIgnoreCase(String name);
}
