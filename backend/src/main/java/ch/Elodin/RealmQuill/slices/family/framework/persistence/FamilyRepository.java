package ch.Elodin.RealmQuill.slices.family.framework.persistence;

import ch.Elodin.RealmQuill.slices.family.entity.Family;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface FamilyRepository extends JpaRepository<Family, Integer> {
    Optional<Family> findByFamilyName(String familyName);
}
