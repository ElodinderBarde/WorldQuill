package ch.Elodin.RealmQuill.slices.sourceaccess.usecase;

import ch.Elodin.RealmQuill.slices.sourceaccess.entity.SourceGrant;

/** Grants of the users (access file on the server). A user without entry gets only the public sources. */
public interface SourceGrantGateway {

    SourceGrant grantFor(String username);
}
