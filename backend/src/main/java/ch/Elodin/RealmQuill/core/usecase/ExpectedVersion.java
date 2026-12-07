package ch.Elodin.RealmQuill.core.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.VersionConflictException;

/**
 * Version of an entity that the client read before its change (HTTP header If-Match). An offline client (Android
 * app) sends it, so a change made in between on another device is not overwritten without notice.
 * NONE: the client does not check; the web app works as before.
 */
public record ExpectedVersion(Long version) {

    public static final ExpectedVersion NONE = new ExpectedVersion(null);

    public static ExpectedVersion of(long version) {
        return new ExpectedVersion(version);
    }

    /** Throws VersionConflictException if the entity changed since the client read it. */
    public void verify(String entityName, Object id, Long currentVersion) {
        if (version != null && !version.equals(currentVersion)) {
            throw new VersionConflictException(entityName, id, currentVersion);
        }
    }
}
