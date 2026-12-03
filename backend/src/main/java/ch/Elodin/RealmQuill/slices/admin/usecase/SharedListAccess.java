package ch.Elodin.RealmQuill.slices.admin.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.ForbiddenException;
import ch.Elodin.RealmQuill.core.usecase.lookup.LookupWritePolicy;
import ch.Elodin.RealmQuill.slices.auth.usecase.AdminAccess;

/** Shared lists (names, looks, talking styles ...): a blocked user adds nothing, only an admin removes. */
public class SharedListAccess implements LookupWritePolicy {

    private final AdminAccess adminAccess;

    public SharedListAccess(AdminAccess adminAccess) {
        this.adminAccess = adminAccess;
    }

    @Override
    public void requireMayAdd() {
        if (adminAccess.currentUser().isSharedListsBlocked()) {
            throw new ForbiddenException("Deine Einträge in die gemeinsamen Listen sind gesperrt. Wende dich an den Administrator.");
        }
    }

    @Override
    public void requireMayRemove() {
        adminAccess.requireAdmin();
    }
}
