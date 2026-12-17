package ch.Elodin.RealmQuill.slices.admin.adapter.web;

import ch.Elodin.RealmQuill.slices.admin.usecase.model.TemplateCopyDTO;
import org.springframework.web.bind.annotation.PostMapping;
import ch.Elodin.RealmQuill.slices.admin.usecase.UserStatisticsInteractor;
import ch.Elodin.RealmQuill.slices.admin.usecase.model.UserStatisticsDTO;
import ch.Elodin.RealmQuill.slices.admin.entity.Feature;
import ch.Elodin.RealmQuill.slices.admin.usecase.ActiveUsersInteractor;
import ch.Elodin.RealmQuill.slices.admin.usecase.FeatureFlagInteractor;
import ch.Elodin.RealmQuill.slices.admin.usecase.model.ActiveUsersDTO;
import ch.Elodin.RealmQuill.slices.admin.usecase.UpdateCheckInteractor;
import ch.Elodin.RealmQuill.slices.admin.usecase.UserAdminInteractor;
import ch.Elodin.RealmQuill.slices.admin.usecase.model.AccessDTO;
import ch.Elodin.RealmQuill.slices.admin.usecase.model.AdminUserDTO;
import ch.Elodin.RealmQuill.slices.admin.usecase.model.AdminUserRequest;
import ch.Elodin.RealmQuill.slices.admin.usecase.model.FeatureFlagDTO;
import ch.Elodin.RealmQuill.slices.admin.usecase.model.FeatureFlagRequest;
import ch.Elodin.RealmQuill.slices.admin.usecase.model.UpdateStatusDTO;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** /api/access for every user; /api/admin/* only for admins (the use cases check the role). */
@RestController
public class AdminController {

    private final FeatureFlagInteractor featureFlags;
    private final UserAdminInteractor users;
    private final UpdateCheckInteractor updateCheck;
    private final UserStatisticsInteractor statistics;
    private final ActiveUsersInteractor activeUsers;

    public AdminController(FeatureFlagInteractor featureFlags, UserAdminInteractor users, UpdateCheckInteractor updateCheck,
                           UserStatisticsInteractor statistics, ActiveUsersInteractor activeUsers) {
        this.featureFlags = featureFlags;
        this.users = users;
        this.updateCheck = updateCheck;
        this.statistics = statistics;
        this.activeUsers = activeUsers;
    }

    @GetMapping("/api/admin/active-users")
    public ActiveUsersDTO activeUsers() {
        return activeUsers.list();
    }

    @GetMapping("/api/admin/statistics")
    public List<UserStatisticsDTO> statistics() {
        return statistics.list();
    }

    @GetMapping("/api/access")
    public AccessDTO access() {
        return featureFlags.accessOfCurrentUser();
    }

    @GetMapping("/api/admin/features")
    public List<FeatureFlagDTO> features() {
        return featureFlags.list();
    }

    @PutMapping("/api/admin/features/{feature}")
    public FeatureFlagDTO updateFeature(@PathVariable Feature feature, @RequestBody FeatureFlagRequest request) {
        return featureFlags.update(feature, request);
    }

    @GetMapping("/api/admin/users")
    public List<AdminUserDTO> users() {
        return users.list();
    }

    @PutMapping("/api/admin/users/{id}")
    public AdminUserDTO changeUser(@PathVariable long id, @RequestBody AdminUserRequest request) {
        return users.change(id, request);
    }

    /** Adds the data of the template account to the account of the user (merge). */
    @PostMapping("/api/admin/users/{id}/template-copy")
    public TemplateCopyDTO copyTemplate(@PathVariable long id) {
        return users.copyTemplate(id);
    }

    @GetMapping("/api/admin/update")
    public UpdateStatusDTO update() {
        return updateCheck.check();
    }
}
