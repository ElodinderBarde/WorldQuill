package ch.Elodin.RealmQuill.slices.admin.adapter.web;

import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.slices.admin.usecase.ActiveUserTracker;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.net.InetAddress;
import java.net.UnknownHostException;
import java.util.Map;

/**
 * Status for the script of the automatic update (deploy/scripts/auto-update.sh). It calls the slot port on the server
 * directly. Only that call gets an answer: nginx adds X-Forwarded-For to every request from outside, and it also
 * answers 404 for /api/internal/ (deploy/nginx/default.conf). Without login (SecurityConfig).
 */
@RestController
public class InternalUpdateController {

    private static final String FORWARDED_FOR = "X-Forwarded-For";

    private final ActiveUserTracker tracker;

    public InternalUpdateController(ActiveUserTracker tracker) {
        this.tracker = tracker;
    }

    @GetMapping("/api/internal/update-status")
    public Map<String, Integer> updateStatus(HttpServletRequest request) {
        if (request.getHeader(FORWARDED_FOR) != null || !isLoopback(request.getRemoteAddr())) {
            throw new NotFoundException("Pfad", request.getRequestURI());
        }
        return Map.of("activeUsers", tracker.activeUsers());
    }

    static boolean isLoopback(String address) {
        try {
            return address != null && InetAddress.getByName(address).isLoopbackAddress();
        } catch (UnknownHostException e) {
            return false;
        }
    }
}
