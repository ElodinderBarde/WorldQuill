package ch.Elodin.RealmQuill.slices.map.framework.stub;

import ch.Elodin.RealmQuill.slices.map.usecase.MapOwnerProvider;

/** Standalone only: one fixed user. Merge: replace with an adapter over CurrentUserGateway. */
public class FixedMapOwnerProvider implements MapOwnerProvider {

    static final long STANDALONE_USER_ID = 1L;

    @Override
    public long currentUserId() {
        return STANDALONE_USER_ID;
    }
}
