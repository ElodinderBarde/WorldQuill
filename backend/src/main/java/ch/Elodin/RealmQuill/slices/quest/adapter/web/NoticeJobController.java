package ch.Elodin.RealmQuill.slices.quest.adapter.web;

import ch.Elodin.RealmQuill.slices.quest.usecase.NoticeJobInteractor;
import ch.Elodin.RealmQuill.slices.quest.usecase.model.response.NoticeJobDTO;
import ch.Elodin.RealmQuill.slices.settlement.entity.PlaceKind;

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

/** Nonsense jobs of the notice board (templates per kind of place). */
@RestController
@RequestMapping("/api/notice-jobs")
public class NoticeJobController {

    private final NoticeJobInteractor jobs;

    public NoticeJobController(NoticeJobInteractor jobs) {
        this.jobs = jobs;
    }

    /** Own jobs, or the jobs of the application (builtIn) while the user has none. */
    @GetMapping
    public List<NoticeJobDTO> jobs() {
        return jobs.jobs();
    }

    /** Body {"placeKind": "CITY"|"VILLAGE"|"HAMLET"|"SITE"|null, "title", "text"}. */
    @PostMapping
    public NoticeJobDTO create(@RequestBody JobRequest request) {
        return jobs.create(request.placeKind(), request.title(), request.text());
    }

    @PutMapping("/{id}")
    public NoticeJobDTO update(@PathVariable long id, @RequestBody JobRequest request) {
        return jobs.update(id, request.placeKind(), request.title(), request.text());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable long id) {
        jobs.delete(id);
        return ResponseEntity.noContent().build();
    }

    /** Copies the jobs of the application into the own list, so that the user can change them. */
    @PostMapping("/adopt")
    public List<NoticeJobDTO> adopt() {
        return jobs.adoptDefaults();
    }

    public record JobRequest(PlaceKind placeKind, String title, String text) {
    }
}
