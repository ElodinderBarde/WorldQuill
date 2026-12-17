package ch.Elodin.RealmQuill.slices.admin.usecase;

import ch.Elodin.RealmQuill.slices.admin.usecase.model.ActiveUsersDTO;
import ch.Elodin.RealmQuill.slices.auth.usecase.AdminAccess;

/**
 * Admin tool: who is logged in and working. A JWT login has no server session, so "logged in" means a request in the
 * window of the ActiveUserTracker. The list is in memory of this backend instance: after a deploy it starts empty.
 */
public class ActiveUsersInteractor {

    private final AdminAccess adminAccess;
    private final ActiveUserTracker tracker;

    public ActiveUsersInteractor(AdminAccess adminAccess, ActiveUserTracker tracker) {
        this.adminAccess = adminAccess;
        this.tracker = tracker;
    }

    public ActiveUsersDTO list() {
        adminAccess.requireAdmin();
        final var users = tracker.activeUserList().stream()
                .map(user -> new ActiveUsersDTO.ActiveUserDTO(user.username(), user.lastRequest()))
                .toList();
        return new ActiveUsersDTO(users.size(), ActiveUserTracker.ACTIVE_WINDOW.toMinutes(), users);
    }
}
