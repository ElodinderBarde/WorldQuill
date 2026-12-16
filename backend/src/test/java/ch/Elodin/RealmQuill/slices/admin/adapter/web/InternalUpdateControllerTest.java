package ch.Elodin.RealmQuill.slices.admin.adapter.web;

import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.slices.admin.usecase.ActiveUserTracker;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;

import java.time.Clock;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class InternalUpdateControllerTest {

    private final InternalUpdateController controller = new InternalUpdateController(new ActiveUserTracker(Clock.systemUTC()));

    private static MockHttpServletRequest from(String address) {
        final MockHttpServletRequest request = new MockHttpServletRequest("GET", "/api/internal/update-status");
        request.setRemoteAddr(address);
        return request;
    }

    @Test
    void theServerItselfGetsTheStatus() {
        assertEquals(0, controller.updateStatus(from("127.0.0.1")).get("activeUsers"));
        assertEquals(0, controller.updateStatus(from("0:0:0:0:0:0:0:1")).get("activeUsers"));
    }

    @Test
    void requestsFromOutsideOrThroughNginxGetNoAnswer() {
        assertThrows(NotFoundException.class, () -> controller.updateStatus(from("203.0.113.7")));
        final MockHttpServletRequest proxied = from("127.0.0.1");
        proxied.addHeader("X-Forwarded-For", "203.0.113.7");
        assertThrows(NotFoundException.class, () -> controller.updateStatus(proxied));
    }
}
