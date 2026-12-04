package ch.Elodin.RealmQuill.slices.monster.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.monster.entity.Monster;

import java.util.List;

public interface MonsterGateway extends EntityGateway<Monster, Integer> {

    List<Monster> findByChallengeRating(Double challengeRating);

    List<Monster> findByKeywordContaining(String keyword);

    List<Monster> findByNameContainingIgnoreCase(String name);

    /** Monsters from the official rules file (srd_key set). */
    List<Monster> findOfficial();

    /** Book monsters that point to an official twin (official_ref_id set). */
    List<Monster> findLinkedToOfficial();
}
