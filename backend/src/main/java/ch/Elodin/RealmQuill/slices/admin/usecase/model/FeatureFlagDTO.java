package ch.Elodin.RealmQuill.slices.admin.usecase.model;

import ch.Elodin.RealmQuill.slices.admin.entity.Feature;
import ch.Elodin.RealmQuill.slices.admin.entity.FeatureFlag;
import ch.Elodin.RealmQuill.slices.auth.entity.RoleEnum;

public record FeatureFlagDTO(Feature feature, boolean active, boolean everyone, RoleEnum roleGroup) {

    public static FeatureFlagDTO of(FeatureFlag flag) {
        return new FeatureFlagDTO(flag.getFeature(), flag.isActive(), flag.isEveryone(), flag.getRoleGroup());
    }
}
