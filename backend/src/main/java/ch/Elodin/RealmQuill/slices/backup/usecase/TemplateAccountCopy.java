package ch.Elodin.RealmQuill.slices.backup.usecase;

import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.usecase.AppUserGateway;
import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupImportResult;

import java.util.Optional;

/**
 * Start data of a new account from a template account: export of the template, import into the new account.
 * The template is an ordinary account that the admin fills with example worlds; its name comes from the configuration.
 */
public class TemplateAccountCopy {

    private final BackupExportInteractor exportInteractor;
    private final BackupImportInteractor importInteractor;
    private final AppUserGateway userGateway;
    private final String templateUsername;

    /** @param templateUsername user name of the template account; empty = no template */
    public TemplateAccountCopy(BackupExportInteractor exportInteractor, BackupImportInteractor importInteractor,
                               AppUserGateway userGateway, String templateUsername) {
        this.exportInteractor = exportInteractor;
        this.importInteractor = importInteractor;
        this.userGateway = userGateway;
        this.templateUsername = templateUsername == null ? "" : templateUsername.strip();
    }

    public boolean isConfigured() {
        return !templateUsername.isEmpty();
    }

    /**
     * Copies the data of the template into the account.
     *
     * @return empty when no template is configured, the template does not exist or is the account itself
     */
    public Optional<BackupImportResult> copyTo(long userId) {
        if (!isConfigured()) {
            return Optional.empty();
        }
        return userGateway.findByUsername(templateUsername)
                .map(AppUser::getId)
                .filter(templateId -> templateId != userId)
                .map(templateId -> importInteractor.importInto(exportInteractor.export(templateId), userId));
    }

    public String templateUsername() {
        return templateUsername;
    }
}
