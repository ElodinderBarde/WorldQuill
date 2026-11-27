package ch.Elodin.RealmQuill.slices.auth.usecase;

import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;

/** Creates the start data of a new user. Other slices implement it, so auth does not depend on them. */
public interface NewUserInitializer {

    void initializeFor(AppUser user);
}
