package ch.Elodin.RealmQuill.slices.monster.framework.persistence;

import ch.Elodin.RealmQuill.slices.monster.entity.MonsterAction;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MonsterActionRepository extends JpaRepository<MonsterAction, Long> {

    List<MonsterAction> findByMonsterId(int monsterId);

    // Bulk delete instead of a derived delete: Hibernate flushes inserts before removals, and the new rows would
    // collide with the old ones on (monster_id, section, position).
    @Modifying(flushAutomatically = true, clearAutomatically = false)
    @Query("delete from MonsterAction action where action.monsterId = :monsterId")
    void deleteByMonsterId(@Param("monsterId") int monsterId);
}
