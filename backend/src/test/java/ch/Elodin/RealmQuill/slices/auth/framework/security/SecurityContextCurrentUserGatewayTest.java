package ch.Elodin.RealmQuill.slices.auth.framework.security;

import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.entity.DefaultUser;
import ch.Elodin.RealmQuill.slices.auth.usecase.AppUserGateway;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.authentication.AuthenticationCredentialsNotFoundException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class SecurityContextCurrentUserGatewayTest {

    private static final String LOGGED_IN_USER = "spieler";

    private final AppUser defaultUser = new AppUser();
    private final AppUser loggedInUser = new AppUser();
    private AppUserGateway userGateway;

    @BeforeEach
    void setUp() {
        userGateway = mock(AppUserGateway.class);
        when(userGateway.findByUsername(DefaultUser.USERNAME)).thenReturn(Optional.of(defaultUser));
        when(userGateway.findByUsername(LOGGED_IN_USER)).thenReturn(Optional.of(loggedInUser));
    }

    @AfterEach
    void clearContext() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void loginOn_anonymousRequest_isRejected() {
        setAnonymous();
        final SecurityContextCurrentUserGateway gateway = new SecurityContextCurrentUserGateway(userGateway, () -> true);

        assertThrows(AuthenticationCredentialsNotFoundException.class, gateway::currentUser);
    }

    @Test
    void loginOff_anonymousRequest_actsAsDefaultUser() {
        setAnonymous();
        final SecurityContextCurrentUserGateway gateway = new SecurityContextCurrentUserGateway(userGateway, () -> false);

        assertSame(defaultUser, gateway.currentUser());
    }

    @Test
    void loggedInUser_isUsedInBothModes() {
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(LOGGED_IN_USER, null, List.of()));

        assertSame(loggedInUser, new SecurityContextCurrentUserGateway(userGateway, () -> true).currentUser());
        assertSame(loggedInUser, new SecurityContextCurrentUserGateway(userGateway, () -> false).currentUser());
    }

    private static void setAnonymous() {
        SecurityContextHolder.getContext().setAuthentication(new AnonymousAuthenticationToken(
                "key", "anonymousUser", AuthorityUtils.createAuthorityList("ROLE_ANONYMOUS")));
    }
}
