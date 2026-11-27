package ch.Elodin.RealmQuill.slices.auth.framework.security;

import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.entity.DefaultUser;
import ch.Elodin.RealmQuill.slices.auth.usecase.AppUserGateway;
import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Component
public class SecurityContextCurrentUserGateway implements CurrentUserGateway {

    private static final String ANONYMOUS_USER = "anonymousUser";

    private final AppUserGateway userGateway;

    public SecurityContextCurrentUserGateway(AppUserGateway userGateway) {
        this.userGateway = userGateway;
    }

    @Override
    public AppUser currentUser() {
        final String username = resolveUsername();
        return userGateway.findByUsername(username)
                .orElseThrow(() -> new IllegalStateException("User not found: " + username));
    }

    private String resolveUsername() {
        final String username = SecurityContextHolder.getContext().getAuthentication().getName();
        // Temporary until the frontend sends the JWT on every request.
        return ANONYMOUS_USER.equals(username) ? DefaultUser.USERNAME : username;
    }
}
