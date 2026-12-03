package ch.Elodin.RealmQuill.slices.admin.framework.persistence;

import ch.Elodin.RealmQuill.slices.admin.entity.Feature;
import ch.Elodin.RealmQuill.slices.admin.entity.FeatureFlag;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FeatureFlagRepository extends JpaRepository<FeatureFlag, Feature> {
}
