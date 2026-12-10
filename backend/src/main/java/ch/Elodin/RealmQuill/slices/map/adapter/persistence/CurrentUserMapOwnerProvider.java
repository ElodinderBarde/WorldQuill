package ch.Elodin.RealmQuill.slices.map.adapter.persistence;

import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import ch.Elodin.RealmQuill.slices.map.usecase.MapOwnerProvider;

/** Owner of maps, assets and settlement rules: the user of the current request. */
public class CurrentUserMapOwnerProvider implements MapOwnerProvider {

    private final CurrentUserGateway currentUser;

    public CurrentUserMapOwnerProvider(CurrentUserGateway currentUser) {
        this.currentUser = currentUser;
    }

    @Override
    public long currentUserId() {
        return currentUser.currentUser().getId();
    }
}
