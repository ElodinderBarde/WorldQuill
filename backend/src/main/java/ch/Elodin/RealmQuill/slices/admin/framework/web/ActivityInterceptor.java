package ch.Elodin.RealmQuill.slices.admin.framework.web;

import ch.Elodin.RealmQuill.slices.admin.usecase.ActiveUserTracker;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.servlet.HandlerInterceptor;

/** Notes the logged-in user of every API request for the count of the active users (no database access). */
public class ActivityInterceptor implements HandlerInterceptor {

    private final ActiveUserTracker tracker;

    public ActivityInterceptor(ActiveUserTracker tracker) {
        this.tracker = tracker;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        final Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.isAuthenticated() && !(authentication instanceof AnonymousAuthenticationToken)) {
            tracker.record(authentication.getName());
        }
        return true;
    }
}
