package ch.Elodin.RealmQuill.slices.world.framework.persistence;

import ch.Elodin.RealmQuill.slices.world.entity.GovernmentType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
@Repository
public interface GovernmentTypeRepository extends JpaRepository<GovernmentType, Integer> {}