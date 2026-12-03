package ch.Elodin.RealmQuill.slices.auth.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.ForbiddenException;
import ch.Elodin.RealmQuill.core.usecase.security.AuthenticationMode;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.entity.RoleEnum;

/**
 * Role of the current user for the rules of the use cases. Without login (local use) the only user is the
 * operator: this user counts as admin.
 */
public class AdminAccess {

    private final CurrentUserGateway currentUserGateway;
    private final AuthenticationMode authenticationMode;

    public AdminAccess(CurrentUserGateway currentUserGateway, AuthenticationMode authenticationMode) {
        this.currentUserGateway = currentUserGateway;
        this.authenticationMode = authenticationMode;
    }

    public AppUser currentUser() {
        return currentUserGateway.currentUser();
    }

    public RoleEnum effectiveRole(AppUser user) {
        return authenticationMode.isEnforced() ? user.getRole() : RoleEnum.ADMIN;
    }

    public boolean isAdmin(AppUser user) {
        return effectiveRole(user) == RoleEnum.ADMIN;
    }

    /** @return the current user, who is an admin */
    public AppUser requireAdmin() {
        final AppUser user = currentUser();
        if (!isAdmin(user)) {
            throw new ForbiddenException("Nur ein Administrator darf das.");
        }
        return user;
    }
}
