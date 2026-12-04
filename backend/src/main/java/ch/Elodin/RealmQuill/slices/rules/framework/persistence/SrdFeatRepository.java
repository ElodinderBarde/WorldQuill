package ch.Elodin.RealmQuill.slices.rules.framework.persistence;

import ch.Elodin.RealmQuill.slices.rules.entity.SrdFeat;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SrdFeatRepository extends JpaRepository<SrdFeat, Integer> {
}
