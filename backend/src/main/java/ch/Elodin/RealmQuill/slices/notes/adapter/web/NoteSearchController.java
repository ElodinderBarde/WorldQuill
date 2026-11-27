package ch.Elodin.RealmQuill.slices.notes.adapter.web;

import ch.Elodin.RealmQuill.slices.notes.usecase.NoteSearchInteractor;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.response.NoteHitDTO;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/notes")
public class NoteSearchController {

    private final NoteSearchInteractor searchInteractor;

    public NoteSearchController(NoteSearchInteractor searchInteractor) {
        this.searchInteractor = searchInteractor;
    }

    /** All notes of the user (free and of entities) whose title or text contains q. */
    @GetMapping("/search")
    public List<NoteHitDTO> search(@RequestParam(name = "q", required = false) String text) {
        return searchInteractor.search(text);
    }

    /** Notes that link to this note with [[title]]. */
    @GetMapping("/{id}/backlinks")
    public List<NoteHitDTO> backlinks(@PathVariable Long id) {
        return searchInteractor.backlinks(id);
    }
}
