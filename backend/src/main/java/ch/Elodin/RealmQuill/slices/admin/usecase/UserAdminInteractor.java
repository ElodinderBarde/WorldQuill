package ch.Elodin.RealmQuill.slices.admin.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.ForbiddenException;
import ch.Elodin.RealmQuill.slices.admin.usecase.model.AdminUserDTO;
import ch.Elodin.RealmQuill.slices.admin.usecase.model.AdminUserRequest;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.entity.RoleEnum;
import ch.Elodin.RealmQuill.slices.auth.usecase.AdminAccess;
import ch.Elodin.RealmQuill.slices.auth.usecase.AppUserGateway;

import java.util.Comparator;
import java.util.List;
import java.util.Objects;

/** Admin tool: role of a user and the block for the shared lists. */
public class UserAdminInteractor {

    private final AppUserGateway userGateway;
    private final AdminAccess adminAccess;

    public UserAdminInteractor(AppUserGateway userGateway, AdminAccess adminAccess) {
        this.userGateway = userGateway;
        this.adminAccess = adminAccess;
    }

    public List<AdminUserDTO> list() {
        adminAccess.requireAdmin();
        return userGateway.findAll().stream()
                .sorted(Comparator.comparing(AppUser::getUsername, String.CASE_INSENSITIVE_ORDER))
                .map(AdminUserDTO::of)
                .toList();
    }

    public AdminUserDTO change(long userId, AdminUserRequest request) {
        final AppUser admin = adminAccess.requireAdmin();
        if (request.role() == null) {
            throw new IllegalArgumentException("Die Rolle fehlt.");
        }
        // Otherwise the last admin could lock everybody out of the admin tools.
        if (Objects.equals(admin.getId(), userId) && request.role() != RoleEnum.ADMIN) {
            throw new ForbiddenException("Die eigene Rolle Administrator kann nicht entfernt werden.");
        }
        final AppUser user = userGateway.getById(userId);
        user.setRole(request.role());
        user.setSharedListsBlocked(request.sharedListsBlocked());
        return AdminUserDTO.of(userGateway.save(user));
    }
}
