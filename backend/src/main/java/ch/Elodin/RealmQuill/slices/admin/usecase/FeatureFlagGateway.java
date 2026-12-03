package ch.Elodin.RealmQuill.slices.admin.usecase;

import ch.Elodin.RealmQuill.slices.admin.entity.Feature;
import ch.Elodin.RealmQuill.slices.admin.entity.FeatureFlag;

import java.util.List;
import java.util.Optional;

public interface FeatureFlagGateway {

    List<FeatureFlag> findAll();

    Optional<FeatureFlag> findByFeature(Feature feature);

    FeatureFlag save(FeatureFlag flag);
}
