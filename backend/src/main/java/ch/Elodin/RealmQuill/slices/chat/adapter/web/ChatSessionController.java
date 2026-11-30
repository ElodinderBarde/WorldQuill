package ch.Elodin.RealmQuill.slices.chat.adapter.web;

import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import ch.Elodin.RealmQuill.slices.chat.usecase.ChatInteractor;
import ch.Elodin.RealmQuill.slices.chat.usecase.model.ChatJoinDTO;
import ch.Elodin.RealmQuill.slices.chat.usecase.model.ChatSessionDTO;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

/** Chat rooms of the DM (logged in): open, list, get the DM token, close. */
@RestController
@RequestMapping("/api/chat/sessions")
public class ChatSessionController {

    private final ChatInteractor chat;
    private final CurrentUserGateway currentUser;

    public ChatSessionController(ChatInteractor chat, CurrentUserGateway currentUser) {
        this.chat = chat;
        this.currentUser = currentUser;
    }

    @GetMapping
    public List<ChatSessionDTO> list() {
        return chat.sessionsOf(ownerId());
    }

    /** Body { name }: new room; the answer has the code for the players and the token of the DM. */
    @PostMapping
    public ChatJoinDTO open(@RequestBody Map<String, String> request) {
        return chat.openSession(ownerId(), request.get("name"));
    }

    @PostMapping("/{id}/game-master-access")
    public ChatJoinDTO gameMasterAccess(@PathVariable long id) {
        return chat.gameMasterAccess(ownerId(), id);
    }

    @PutMapping("/{id}/closed")
    public ResponseEntity<Void> close(@PathVariable long id) {
        chat.closeSession(ownerId(), id);
        return ResponseEntity.noContent().build();
    }

    private long ownerId() {
        return currentUser.currentUser().getId();
    }
}
