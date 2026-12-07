package ch.Elodin.RealmQuill.core.usecase.exception;

/** The entity changed since the client read it. The client loads the current state and decides again. */
public class VersionConflictException extends RuntimeException {

    private final transient Long currentVersion;

    public VersionConflictException(String entityName, Object id, Long currentVersion) {
        super(entityName + " " + id + " wurde inzwischen geändert (aktuelle Version " + currentVersion + ").");
        this.currentVersion = currentVersion;
    }

    public Long getCurrentVersion() {
        return currentVersion;
    }
}
