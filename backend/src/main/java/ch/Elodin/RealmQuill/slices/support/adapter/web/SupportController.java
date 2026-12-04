package ch.Elodin.RealmQuill.slices.support.adapter.web;

import ch.Elodin.RealmQuill.slices.support.usecase.SupportInteractor;
import ch.Elodin.RealmQuill.slices.support.usecase.model.SupportConversationDTO;
import ch.Elodin.RealmQuill.slices.support.usecase.model.SupportMessageDTO;
import ch.Elodin.RealmQuill.slices.support.usecase.model.SupportMessageRequest;
import ch.Elodin.RealmQuill.slices.support.usecase.model.SupportStatusDTO;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Support conversations between the operator (ADMIN) and the users. */
@RestController
@RequestMapping("/api/support")
public class SupportController {

    private final SupportInteractor support;

    public SupportController(SupportInteractor support) {
        this.support = support;
    }

    @GetMapping("/status")
    public SupportStatusDTO status() {
        return support.status();
    }

    /** Only ADMIN (403 otherwise). */
    @GetMapping("/conversations")
    public List<SupportConversationDTO> conversations() {
        return support.conversations();
    }

    /** The own conversation, or any conversation for ADMIN (403 otherwise). */
    @GetMapping("/conversations/{userId}/messages")
    public List<SupportMessageDTO> messages(@PathVariable long userId) {
        return support.messages(userId);
    }

    @PostMapping("/conversations/{userId}/messages")
    public SupportMessageDTO write(@PathVariable long userId, @RequestBody SupportMessageRequest request) {
        return support.write(userId, request.text());
    }

    @PutMapping("/conversations/{userId}/read")
    public ResponseEntity<Void> markRead(@PathVariable long userId) {
        support.markRead(userId);
        return ResponseEntity.noContent().build();
    }
}
