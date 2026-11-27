package ch.Elodin.RealmQuill.slices.auth.usecase;

import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;

public interface CurrentUserGateway {

    /** The user of the current request; falls back to {@link DefaultUser} for anonymous requests. */
    AppUser currentUser();
}
