package ch.Elodin.RealmQuill.slices.backup.usecase;

/** The import cannot run in the current state of the account (e.g. the account already has worlds). */
public class BackupNotPossibleException extends RuntimeException {

    public BackupNotPossibleException(String message) {
        super(message);
    }
}
