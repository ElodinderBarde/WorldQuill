package ch.Elodin.RealmQuill.slices.sourceaccess.usecase;

import ch.Elodin.RealmQuill.core.usecase.security.AuthenticationMode;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.entity.RoleEnum;
import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import ch.Elodin.RealmQuill.slices.sourceaccess.entity.SourceGrant;

import java.util.List;
import java.util.Set;
import java.util.function.Function;

/**
 * Which source books the current user may see: catalog entries (monsters, items) and the shared PDFs.
 * An administrator (the owner of the books) and a tester see everything; the role on the admin page decides.
 * Without login (local use) everything is visible too, because then only the owner uses the application.
 */
public class SourceAccessInteractor {

    private static final Set<RoleEnum> ROLES_WITH_ALL_SOURCES = Set.of(RoleEnum.ADMIN, RoleEnum.TESTER);

    private final CurrentUserGateway currentUserGateway;
    private final AuthenticationMode authenticationMode;
    private final SourceGrantGateway grantGateway;

    public SourceAccessInteractor(CurrentUserGateway currentUserGateway, AuthenticationMode authenticationMode,
                                  SourceGrantGateway grantGateway) {
        this.currentUserGateway = currentUserGateway;
        this.authenticationMode = authenticationMode;
        this.grantGateway = grantGateway;
    }

    public SourceGrant currentGrant() {
        if (!authenticationMode.isEnforced()) {
            return SourceGrant.everything();
        }
        final AppUser user = currentUserGateway.currentUser();
        return ROLES_WITH_ALL_SOURCES.contains(user.getRole())
                ? SourceGrant.everything()
                : grantGateway.grantFor(user.getUsername());
    }

    /** The entries whose source book the current user may see. */
    public <T> List<T> visible(List<T> entries, Function<T, String> sourceBookOf) {
        final SourceGrant grant = currentGrant();
        return entries.stream().filter(entry -> grant.allows(sourceBookOf.apply(entry))).toList();
    }

    public boolean mayRead(String sourceBook) {
        return currentGrant().allows(sourceBook);
    }
}
