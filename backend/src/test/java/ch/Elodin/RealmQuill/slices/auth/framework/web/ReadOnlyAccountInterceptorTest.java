package ch.Elodin.RealmQuill.slices.auth.framework.web;

import ch.Elodin.RealmQuill.core.usecase.exception.ForbiddenException;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class ReadOnlyAccountInterceptorTest {

    private final AppUser user = mock(AppUser.class);
    private final CurrentUserGateway currentUser = mock(CurrentUserGateway.class);
    private final ReadOnlyAccountInterceptor interceptor = new ReadOnlyAccountInterceptor(currentUser);

    @BeforeEach
    void logIn() {
        SecurityContextHolder.getContext().setAuthentication(UsernamePasswordAuthenticationToken.authenticated("demo", null, List.of()));
        when(currentUser.currentUser()).thenReturn(user);
    }

    @AfterEach
    void logOut() {
        SecurityContextHolder.clearContext();
    }

    private boolean handle(String method, String path) {
        return interceptor.preHandle(new MockHttpServletRequest(method, path), new MockHttpServletResponse(), new Object());
    }

    @Test
    void aReadOnlyAccountReadsButChangesNothing() {
        when(user.isReadOnly()).thenReturn(true);
        assertTrue(handle("GET", "/api/quests"));
        assertTrue(handle("POST", "/api/auth/login"));
        assertThrows(ForbiddenException.class, () -> handle("POST", "/api/quests"));
        assertThrows(ForbiddenException.class, () -> handle("DELETE", "/api/notes/4"));
    }

    @Test
    void aRequestWithoutLoginHasNoAccount() {
        SecurityContextHolder.clearContext();
        assertTrue(handle("POST", "/api/chat/public/room/messages"));
        verify(currentUser, never()).currentUser();
    }

    @Test
    void aNormalAccountChangesAsBefore() {
        when(user.isReadOnly()).thenReturn(false);
        assertTrue(handle("PUT", "/api/quests/1"));
    }
}
