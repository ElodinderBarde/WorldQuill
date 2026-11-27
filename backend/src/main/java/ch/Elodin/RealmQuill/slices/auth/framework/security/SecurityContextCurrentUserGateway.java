package ch.Elodin.RealmQuill.slices.auth.framework.security;

import ch.Elodin.RealmQuill.core.usecase.security.AuthenticationMode;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.entity.DefaultUser;
import ch.Elodin.RealmQuill.slices.auth.usecase.AppUserGateway;
import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;

import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.authentication.AuthenticationCredentialsNotFoundException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Component
public class SecurityContextCurrentUserGateway implements CurrentUserGateway {

    private final AppUserGateway userGateway;
    private final AuthenticationMode authenticationMode;

    public SecurityContextCurrentUserGateway(AppUserGateway userGateway, AuthenticationMode authenticationMode) {
        this.userGateway = userGateway;
        this.authenticationMode = authenticationMode;
    }

    @Override
    public AppUser currentUser() {
        final String username = resolveUsername();
        return userGateway.findByUsername(username)
                .orElseThrow(() -> new IllegalStateException("User not found: " + username));
    }

    private String resolveUsername() {
        final Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (isLoggedIn(authentication)) {
            return authentication.getName();
        }
        // The seed user is only a stand-in while the login is switched off.
        if (!authenticationMode.isEnforced()) {
            return DefaultUser.USERNAME;
        }
        throw new AuthenticationCredentialsNotFoundException("Kein angemeldeter Benutzer");
    }

    private boolean isLoggedIn(Authentication authentication) {
        return authentication != null
                && authentication.isAuthenticated()
                && !(authentication instanceof AnonymousAuthenticationToken);
    }
}
