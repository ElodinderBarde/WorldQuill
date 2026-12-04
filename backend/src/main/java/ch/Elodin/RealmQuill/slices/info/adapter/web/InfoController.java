package ch.Elodin.RealmQuill.slices.info.adapter.web;

import ch.Elodin.RealmQuill.slices.info.entity.InfoTextKey;
import ch.Elodin.RealmQuill.slices.info.usecase.InfoInteractor;
import ch.Elodin.RealmQuill.slices.info.usecase.model.FeedbackCommentDTO;
import ch.Elodin.RealmQuill.slices.info.usecase.model.FeedbackCommentRequest;
import ch.Elodin.RealmQuill.slices.info.usecase.model.FeedbackEntryDTO;
import ch.Elodin.RealmQuill.slices.info.usecase.model.FeedbackRequest;
import ch.Elodin.RealmQuill.slices.info.usecase.model.FeedbackSeenRequest;
import ch.Elodin.RealmQuill.slices.info.usecase.model.InfoTextDTO;
import ch.Elodin.RealmQuill.slices.info.usecase.model.InfoTextRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Tab "Info": texts of the operator and feedback of all users (no tenant separation). */
@RestController
@RequestMapping("/api/info")
public class InfoController {

    private final InfoInteractor info;

    public InfoController(InfoInteractor info) {
        this.info = info;
    }

    @GetMapping("/texts/{key}")
    public InfoTextDTO text(@PathVariable InfoTextKey key) {
        return info.text(key);
    }

    /** Only ADMIN (403 otherwise). */
    @PutMapping("/texts/{key}")
    public InfoTextDTO updateText(@PathVariable InfoTextKey key, @RequestBody InfoTextRequest request) {
        return info.updateText(key, request.content());
    }

    /** Only ADMIN (403 otherwise). */
    @DeleteMapping("/texts/{key}")
    public ResponseEntity<Void> removeText(@PathVariable InfoTextKey key) {
        info.removeText(key);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/feedback")
    public List<FeedbackEntryDTO> feedback() {
        return info.feedback();
    }

    @PostMapping("/feedback")
    public FeedbackEntryDTO addFeedback(@RequestBody FeedbackRequest request) {
        return info.addFeedback(request.kind(), request.page(), request.text());
    }

    /** The author or ADMIN (403 otherwise). */
    @DeleteMapping("/feedback/{id}")
    public ResponseEntity<Void> deleteFeedback(@PathVariable long id) {
        info.deleteFeedback(id);
        return ResponseEntity.noContent().build();
    }

    /** Vote of the current user; not for the own entry (403). Repeated calls change nothing. */
    @PutMapping("/feedback/{id}/vote")
    public ResponseEntity<Void> vote(@PathVariable long id) {
        info.vote(id, true);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/feedback/{id}/vote")
    public ResponseEntity<Void> removeVote(@PathVariable long id) {
        info.vote(id, false);
        return ResponseEntity.noContent().build();
    }

    /** Only ADMIN (403 otherwise). */
    @PutMapping("/feedback/{id}/seen")
    public ResponseEntity<Void> markSeen(@PathVariable long id, @RequestBody FeedbackSeenRequest request) {
        info.markSeen(id, request.seen());
        return ResponseEntity.noContent().build();
    }

    /** Only ADMIN (403 otherwise). */
    @PostMapping("/feedback/{id}/comments")
    public FeedbackCommentDTO addComment(@PathVariable long id, @RequestBody FeedbackCommentRequest request) {
        return info.addComment(id, request.text());
    }

    /** Only ADMIN (403 otherwise). */
    @DeleteMapping("/feedback/comments/{commentId}")
    public ResponseEntity<Void> deleteComment(@PathVariable long commentId) {
        info.deleteComment(commentId);
        return ResponseEntity.noContent().build();
    }
}
