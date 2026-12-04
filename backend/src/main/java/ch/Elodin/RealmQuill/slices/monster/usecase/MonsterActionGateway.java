package ch.Elodin.RealmQuill.slices.monster.usecase;

import ch.Elodin.RealmQuill.slices.monster.entity.MonsterAction;

import java.util.List;

public interface MonsterActionGateway {

    /** In the order of the stat block: section, then position. */
    List<MonsterAction> findByMonsterId(int monsterId);

    /** Deletes at once, so that new rows with the same position do not collide with the old ones. */
    void deleteByMonsterId(int monsterId);

    void saveAll(List<MonsterAction> actions);
}
