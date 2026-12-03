package ch.Elodin.RealmQuill.slices.admin.adapter.persistence;

import ch.Elodin.RealmQuill.slices.admin.entity.Feature;
import ch.Elodin.RealmQuill.slices.admin.entity.FeatureFlag;
import ch.Elodin.RealmQuill.slices.admin.framework.persistence.FeatureFlagRepository;
import ch.Elodin.RealmQuill.slices.admin.usecase.FeatureFlagGateway;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;

@Component
public class JpaFeatureFlagGateway implements FeatureFlagGateway {

    private final FeatureFlagRepository repository;

    public JpaFeatureFlagGateway(FeatureFlagRepository repository) {
        this.repository = repository;
    }

    @Override
    public List<FeatureFlag> findAll() {
        return repository.findAll();
    }

    @Override
    public Optional<FeatureFlag> findByFeature(Feature feature) {
        return repository.findById(feature);
    }

    @Override
    public FeatureFlag save(FeatureFlag flag) {
        return repository.save(flag);
    }
}
