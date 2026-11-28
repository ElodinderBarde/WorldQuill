package ch.Elodin.RealmQuill.slices.notes.framework.config;

import ch.Elodin.RealmQuill.slices.notes.usecase.NotesTrashInteractor;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/** Deletes the expired recycle bin entries finally (default: every hour, first run one minute after the start). */
@Component
public class NotesTrashPurgeJob {

    private static final Logger LOG = LoggerFactory.getLogger(NotesTrashPurgeJob.class);

    private final NotesTrashInteractor trashInteractor;

    public NotesTrashPurgeJob(NotesTrashInteractor trashInteractor) {
        this.trashInteractor = trashInteractor;
    }

    @Scheduled(fixedDelayString = "${app.notes.trash-purge-interval:PT1H}", initialDelayString = "PT1M")
    public void purgeExpiredTrash() {
        final int deleted = trashInteractor.purgeExpired();
        if (deleted > 0) {
            LOG.info("Papierkorb: {} abgelaufene Eintraege endgueltig geloescht", deleted);
        }
    }
}
