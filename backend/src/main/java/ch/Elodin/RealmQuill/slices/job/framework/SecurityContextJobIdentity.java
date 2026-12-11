package ch.Elodin.RealmQuill.slices.job.framework;

import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.usecase.AppUserGateway;
import ch.Elodin.RealmQuill.slices.job.usecase.JobIdentity;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;

import java.util.function.Supplier;

/**
 * The worker thread gets the same login as a web request of the owner (see JwtAuthenticationFilter): the use cases
 * find the current user, his rights and his data as usual.
 */
public class SecurityContextJobIdentity implements JobIdentity {

    private final AppUserGateway users;
    private final UserDetailsService userDetails;

    public SecurityContextJobIdentity(AppUserGateway users, UserDetailsService userDetails) {
        this.users = users;
        this.userDetails = userDetails;
    }

    @Override
    public <T> T runAs(long userId, Supplier<T> work) {
        final AppUser user = users.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("Der Besitzer des Auftrags existiert nicht mehr."));
        final UserDetails details = userDetails.loadUserByUsername(user.getUsername());
        final SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(new UsernamePasswordAuthenticationToken(details, null, details.getAuthorities()));
        SecurityContextHolder.setContext(context);
        try {
            return work.get();
        } finally {
            SecurityContextHolder.clearContext();
        }
    }
}
