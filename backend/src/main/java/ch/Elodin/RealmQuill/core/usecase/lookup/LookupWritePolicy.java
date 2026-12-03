package ch.Elodin.RealmQuill.core.usecase.lookup;

/** Who may add entries to a lookup table and who may remove them. Throws ForbiddenException if not allowed. */
public interface LookupWritePolicy {

    void requireMayAdd();

    void requireMayRemove();
}
