package ch.Elodin.RealmQuill.slices.auth.framework.web;

import ch.Elodin.RealmQuill.core.usecase.exception.ForbiddenException;
import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.servlet.HandlerInterceptor;

import java.util.Set;

/**
 * Refuses every change of an account with the mark "read only" (demo account): only GET, HEAD and OPTIONS pass.
 * The paths of /api/auth stay open (login, logout), and so do requests without login (public chat): they have no
 * account. A ForbiddenException becomes HTTP 403 with a message.
 */
public class ReadOnlyAccountInterceptor implements HandlerInterceptor {

    static final String MESSAGE = "Demo-Konto: Hier kannst du nur lesen. Für eigene Welten registriere dich.";
    private static final Set<String> READING_METHODS = Set.of("GET", "HEAD", "OPTIONS");
    private static final String OPEN_PREFIX = "/api/auth/";

    private final CurrentUserGateway currentUser;

    public ReadOnlyAccountInterceptor(CurrentUserGateway currentUser) {
        this.currentUser = currentUser;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        if (READING_METHODS.contains(request.getMethod()) || request.getRequestURI().startsWith(OPEN_PREFIX) || !isLoggedIn()) {
            return true;
        }
        if (currentUser.currentUser().isReadOnly()) {
            throw new ForbiddenException(MESSAGE);
        }
        return true;
    }

    private static boolean isLoggedIn() {
        final Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        return authentication != null && authentication.isAuthenticated()
                && !(authentication instanceof AnonymousAuthenticationToken);
    }
}
