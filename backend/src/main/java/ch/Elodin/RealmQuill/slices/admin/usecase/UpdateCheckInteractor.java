package ch.Elodin.RealmQuill.slices.admin.usecase;

import ch.Elodin.RealmQuill.slices.admin.usecase.model.UpdateStatusDTO;
import ch.Elodin.RealmQuill.slices.auth.usecase.AdminAccess;

/** Admin tool: compares the running version with the newest release. */
public class UpdateCheckInteractor {

    private final AdminAccess adminAccess;
    private final ReleaseSource releaseSource;
    private final String currentVersion;
    private final ActiveUserTracker activeUsers;

    public UpdateCheckInteractor(AdminAccess adminAccess, ReleaseSource releaseSource, String currentVersion,
                                 ActiveUserTracker activeUsers) {
        this.adminAccess = adminAccess;
        this.releaseSource = releaseSource;
        this.currentVersion = currentVersion;
        this.activeUsers = activeUsers;
    }

    public UpdateStatusDTO check() {
        adminAccess.requireAdmin();
        final String latest = releaseSource.latestVersion().orElse(null);
        final boolean updateAvailable = latest != null && !latest.equals(currentVersion);
        return new UpdateStatusDTO(currentVersion, latest, releaseSource.isConfigured(), updateAvailable, activeUsers.activeUsers());
    }
}
