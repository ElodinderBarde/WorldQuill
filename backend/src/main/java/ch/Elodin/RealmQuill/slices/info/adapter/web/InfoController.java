package ch.Elodin.RealmQuill.slices.info.adapter.web;

import ch.Elodin.RealmQuill.slices.info.entity.InfoTextKey;
import ch.Elodin.RealmQuill.slices.info.usecase.InfoInteractor;
import ch.Elodin.RealmQuill.slices.info.usecase.model.FeedbackEntryDTO;
import ch.Elodin.RealmQuill.slices.info.usecase.model.FeedbackRequest;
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

    @GetMapping("/feedback")
    public List<FeedbackEntryDTO> feedback() {
        return info.feedback();
    }

    @PostMapping("/feedback")
    public FeedbackEntryDTO addFeedback(@RequestBody FeedbackRequest request) {
        return info.addFeedback(request.kind(), request.text());
    }

    /** The author or ADMIN (403 otherwise). */
    @DeleteMapping("/feedback/{id}")
    public ResponseEntity<Void> deleteFeedback(@PathVariable long id) {
        info.deleteFeedback(id);
        return ResponseEntity.noContent().build();
    }
}
