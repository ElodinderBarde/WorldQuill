package ch.Elodin.RealmQuill.slices.guide.adapter.web;

import ch.Elodin.RealmQuill.slices.guide.usecase.GuideInteractor;
import ch.Elodin.RealmQuill.slices.guide.usecase.model.GuideOverviewDTO;
import ch.Elodin.RealmQuill.slices.guide.usecase.model.GuidePageDTO;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Guide of the application: everyone reads it, only ADMIN writes (403 for others). */
@RestController
@RequestMapping("/api/guide")
public class GuideController {

    private final GuideInteractor guide;

    public GuideController(GuideInteractor guide) {
        this.guide = guide;
    }

    /** Pages without text, hidden (for the current user) and editable. */
    @GetMapping
    public GuideOverviewDTO overview() {
        return guide.overview();
    }

    @GetMapping("/{id}")
    public GuidePageDTO page(@PathVariable long id) {
        return guide.page(id);
    }

    /** Target of a wiki link [[Titel]]; 404 when the guide has no page with this title. */
    @GetMapping("/by-title")
    public GuidePageDTO pageByTitle(@RequestParam String title) {
        return guide.pageByTitle(title);
    }

    @PostMapping
    public GuidePageDTO create(@RequestBody PageRequest request) {
        return guide.create(request.folderPath(), request.title(), request.content());
    }

    @PutMapping("/{id}")
    public GuidePageDTO update(@PathVariable long id, @RequestBody PageRequest request) {
        return guide.update(id, request.folderPath(), request.title(), request.content());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable long id) {
        guide.delete(id);
        return ResponseEntity.noContent().build();
    }

    /** Body {"hidden": true}: hides the guide in the notes tree of the current user. */
    @PutMapping("/hidden")
    public ResponseEntity<Void> setHidden(@RequestBody HiddenRequest request) {
        guide.setHidden(request.hidden());
        return ResponseEntity.ok().build();
    }

    public record PageRequest(String folderPath, String title, String content) {
    }

    public record HiddenRequest(boolean hidden) {
    }
}
