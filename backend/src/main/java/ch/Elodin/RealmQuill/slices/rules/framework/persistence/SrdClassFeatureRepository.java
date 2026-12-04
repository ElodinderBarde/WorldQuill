package ch.Elodin.RealmQuill.slices.rules.framework.persistence;

import ch.Elodin.RealmQuill.slices.rules.entity.SrdClassFeature;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SrdClassFeatureRepository extends JpaRepository<SrdClassFeature, Integer> {
}
