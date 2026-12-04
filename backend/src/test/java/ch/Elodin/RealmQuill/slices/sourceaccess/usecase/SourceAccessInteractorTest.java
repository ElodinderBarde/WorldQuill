package ch.Elodin.RealmQuill.slices.sourceaccess.usecase;

import ch.Elodin.RealmQuill.core.usecase.security.AuthenticationMode;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.entity.RoleEnum;
import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import ch.Elodin.RealmQuill.slices.sourceaccess.entity.SourceGrant;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.function.Function;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class SourceAccessInteractorTest {

    private static final String BOOK = "Monster Manual";

    private final CurrentUserGateway currentUser = mock(CurrentUserGateway.class);
    private final AuthenticationMode authentication = mock(AuthenticationMode.class);
    private final SourceGrantGateway grants = mock(SourceGrantGateway.class);
    private final SourceAccessInteractor access = new SourceAccessInteractor(currentUser, authentication, grants);

    @Test
    void withoutLogin_everythingIsVisible() {
        when(authentication.isEnforced()).thenReturn(false);

        assertTrue(access.mayRead(BOOK));
        verify(grants, never()).grantFor(any());
    }

    @Test
    void anAdministratorSeesEverything() {
        when(authentication.isEnforced()).thenReturn(true);
        when(currentUser.currentUser()).thenReturn(user("Elodin", RoleEnum.ADMIN));

        assertTrue(access.mayRead(BOOK));
        verify(grants, never()).grantFor(any());
    }

    @Test
    void aTesterSeesEverythingWithoutEntryInTheAccessFile() {
        when(authentication.isEnforced()).thenReturn(true);
        when(currentUser.currentUser()).thenReturn(user("Tess", RoleEnum.TESTER));

        assertEquals(List.of(BOOK, "Volo's Guide", ""), access.visible(List.of(BOOK, "Volo's Guide", ""), Function.identity()));
        assertTrue(access.mayRead("Volo's Guide"));
        verify(grants, never()).grantFor(any());
    }

    @Test
    void aUserSeesOnlyHisGrantedSources() {
        when(authentication.isEnforced()).thenReturn(true);
        when(currentUser.currentUser()).thenReturn(user("Mira", RoleEnum.USER));
        when(grants.grantFor("Mira")).thenReturn(SourceGrant.of(List.of(BOOK), List.of()));

        assertEquals(List.of(BOOK, ""), access.visible(List.of(BOOK, "Volo's Guide", ""), Function.identity()));
    }

    private static AppUser user(String name, RoleEnum role) {
        final AppUser user = new AppUser();
        user.setUsername(name);
        user.setRole(role);
        return user;
    }
}
