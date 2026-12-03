package ch.Elodin.RealmQuill.slices.combat.framework.persistence;

import ch.Elodin.RealmQuill.slices.combat.entity.EncounterCategory;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EncounterCategoryRepository extends JpaRepository<EncounterCategory, Integer> {

    List<EncounterCategory> findAllByOrderByNameAsc();

    Optional<EncounterCategory> findByName(String name);
}
