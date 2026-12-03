package ch.Elodin.RealmQuill.core.usecase.lookup;

import ch.Elodin.RealmQuill.core.usecase.exception.ForbiddenException;

/** Former behaviour of all lookup tables: everybody adds, nobody removes through the lookup endpoints. */
public class AddOnlyLookupPolicy implements LookupWritePolicy {

    @Override
    public void requireMayAdd() {
        // Everybody may add.
    }

    @Override
    public void requireMayRemove() {
        throw new ForbiddenException("Einträge dieser Liste werden nicht entfernt.");
    }
}
