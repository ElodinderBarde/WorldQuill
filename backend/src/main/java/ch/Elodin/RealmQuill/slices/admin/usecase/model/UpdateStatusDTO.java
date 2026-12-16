package ch.Elodin.RealmQuill.slices.admin.usecase.model;

/**
 * @param latestVersion null: no source configured or no answer
 * @param sourceConfigured false: the check is only prepared (no server access yet)
 * @param activeUsers users with a request in the last minutes (ActiveUserTracker); the automatic update waits for 0
 */
public record UpdateStatusDTO(String currentVersion, String latestVersion, boolean sourceConfigured, boolean updateAvailable,
                              int activeUsers) {
}
