package ch.Elodin.RealmQuill.slices.admin.usecase.model;

/**
 * @param latestVersion null: no source configured or no answer
 * @param sourceConfigured false: the check is only prepared (no server access yet)
 */
public record UpdateStatusDTO(String currentVersion, String latestVersion, boolean sourceConfigured, boolean updateAvailable) {
}
