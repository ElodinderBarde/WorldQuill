package ch.Elodin.RealmQuill.slices.admin.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.slices.admin.entity.Feature;
import ch.Elodin.RealmQuill.slices.admin.entity.FeatureFlag;
import ch.Elodin.RealmQuill.slices.admin.usecase.model.AccessDTO;
import ch.Elodin.RealmQuill.slices.admin.usecase.model.FeatureFlagDTO;
import ch.Elodin.RealmQuill.slices.admin.usecase.model.FeatureFlagRequest;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.entity.RoleEnum;
import ch.Elodin.RealmQuill.slices.auth.usecase.AdminAccess;

import java.time.Clock;
import java.util.Comparator;
import java.util.EnumSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Feature flags: which role sees which function. The flags only show or hide functions in the frontend.
 * They do not protect data: the data of a user stay his own (owner_id).
 */
public class FeatureFlagInteractor {

    private final FeatureFlagGateway gateway;
    private final AdminAccess adminAccess;
    private final Clock clock;

    public FeatureFlagInteractor(FeatureFlagGateway gateway, AdminAccess adminAccess, Clock clock) {
        this.gateway = gateway;
        this.adminAccess = adminAccess;
        this.clock = clock;
    }

    public AccessDTO accessOfCurrentUser() {
        final AppUser user = adminAccess.currentUser();
        final RoleEnum role = adminAccess.effectiveRole(user);
        final Set<Feature> features = gateway.findAll().stream()
                .filter(flag -> flag.isEnabledFor(role))
                .map(FeatureFlag::getFeature)
                .collect(Collectors.toCollection(() -> EnumSet.noneOf(Feature.class)));
        return new AccessDTO(role, adminAccess.isAdmin(user), features, user.isReadOnly());
    }

    public List<FeatureFlagDTO> list() {
        adminAccess.requireAdmin();
        return gateway.findAll().stream()
                .sorted(Comparator.comparing(FeatureFlag::getFeature))
                .map(FeatureFlagDTO::of)
                .toList();
    }

    public FeatureFlagDTO update(Feature feature, FeatureFlagRequest request) {
        adminAccess.requireAdmin();
        final FeatureFlag flag = gateway.findByFeature(feature)
                .orElseThrow(() -> new NotFoundException("Funktion", feature));
        // Admins have every active function: ADMIN as group means the same as no group.
        final RoleEnum roleGroup = request.roleGroup() == RoleEnum.ADMIN ? null : request.roleGroup();
        flag.change(request.active(), request.everyone(), roleGroup, clock.instant());
        return FeatureFlagDTO.of(gateway.save(flag));
    }
}
