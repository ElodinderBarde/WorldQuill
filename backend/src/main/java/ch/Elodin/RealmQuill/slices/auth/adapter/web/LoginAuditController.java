package ch.Elodin.RealmQuill.slices.auth.adapter.web;

import ch.Elodin.RealmQuill.slices.auth.usecase.LoginAuditInteractor;
import ch.Elodin.RealmQuill.slices.auth.usecase.model.response.LoginOverviewDTO;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Admin: log of the logins and lifting the lock of a name. */
@RestController
@RequestMapping("/api/admin/logins")
public class LoginAuditController {

    private static final String DEFAULT_LIMIT = "200";

    public record UnlockRequest(String username) {
    }

    private final LoginAuditInteractor audit;

    public LoginAuditController(LoginAuditInteractor audit) {
        this.audit = audit;
    }

    @GetMapping
    public LoginOverviewDTO overview(@RequestParam(defaultValue = DEFAULT_LIMIT) int limit,
                                     @RequestParam(defaultValue = "false") boolean failedOnly) {
        return audit.overview(limit, failedOnly);
    }

    @PostMapping("/unlock")
    public ResponseEntity<Void> unlock(@RequestBody UnlockRequest request) {
        audit.unlock(request.username());
        return ResponseEntity.noContent().build();
    }
}
