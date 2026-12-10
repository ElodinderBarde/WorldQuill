package ch.Elodin.RealmQuill.slices.map.usecase;

/**
 * Port: id of the user who works now. Standalone: a fixed user. In RealmQuill an adapter over CurrentUserGateway.
 * The asset slice uses it as well.
 */
public interface MapOwnerProvider {

    long currentUserId();
}
