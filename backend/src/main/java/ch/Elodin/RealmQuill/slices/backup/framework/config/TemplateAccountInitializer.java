package ch.Elodin.RealmQuill.slices.backup.framework.config;

import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.usecase.NewUserInitializer;
import ch.Elodin.RealmQuill.slices.backup.usecase.TemplateAccountCopy;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * Copies the template account into a new account after the registration is committed, in its own transaction.
 * A failed copy must not undo the registration: the account then stays empty and the log names the cause.
 */
public class TemplateAccountInitializer implements NewUserInitializer {

    private static final Logger LOG = LoggerFactory.getLogger(TemplateAccountInitializer.class);

    private final TemplateAccountCopy templateCopy;
    private final TransactionTemplate ownTransaction;

    public TemplateAccountInitializer(TemplateAccountCopy templateCopy, PlatformTransactionManager transactionManager) {
        this.templateCopy = templateCopy;
        this.ownTransaction = new TransactionTemplate(transactionManager);
        this.ownTransaction.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);
    }

    @Override
    public void initializeFor(AppUser user) {
        if (!templateCopy.isConfigured()) {
            return;
        }
        if (!TransactionSynchronizationManager.isSynchronizationActive()) {
            copy(user);
            return;
        }
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                copy(user);
            }
        });
    }

    // Catches everything: the registration has already succeeded and answers the user in any case.
    private void copy(AppUser user) {
        try {
            ownTransaction.executeWithoutResult(status -> templateCopy.copyTo(user.getId()).ifPresentOrElse(
                    result -> LOG.info("Template {} copied into account {}: {} rows, {} images",
                            templateCopy.templateUsername(), user.getId(),
                            result.rowsPerTable().values().stream().mapToInt(Integer::intValue).sum(), result.images()),
                    () -> LOG.warn("Template account {} not found; account {} starts empty",
                            templateCopy.templateUsername(), user.getId())));
        } catch (RuntimeException e) {
            LOG.warn("Copy of template {} into account {} failed; the account starts empty", templateCopy.templateUsername(),
                    user.getId(), e);
        }
    }
}
