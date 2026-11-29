package ch.Elodin.RealmQuill.slices.world.framework.persistence;

import ch.Elodin.RealmQuill.slices.world.entity.Faction;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface FactionRepository extends JpaRepository<Faction, Integer> {
}



