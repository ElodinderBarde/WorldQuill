package ch.Elodin.RealmQuill.slices.backup.usecase;

/** Id of the user whose data the backup reads or writes: the same owner that the database filter uses. */
public interface BackupOwner {

    /** @throws ch.Elodin.RealmQuill.core.usecase.exception.ForbiddenException without a user */
    long currentOwnerId();
}
