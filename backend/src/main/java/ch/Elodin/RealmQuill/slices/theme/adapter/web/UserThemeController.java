package ch.Elodin.RealmQuill.slices.theme.adapter.web;

import ch.Elodin.RealmQuill.slices.theme.usecase.ThemeDTO;
import ch.Elodin.RealmQuill.slices.theme.usecase.UserThemeInteractor;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Own themes of the user (settings dialog). */
@RestController
@RequestMapping("/api/themes")
public class UserThemeController {

    private final UserThemeInteractor interactor;

    public UserThemeController(UserThemeInteractor interactor) {
        this.interactor = interactor;
    }

    @GetMapping
    public List<ThemeDTO> getAll() {
        return interactor.getAll();
    }

    /** Body { name, values }; an existing name is replaced. */
    @PostMapping
    public ThemeDTO save(@RequestBody ThemeDTO request) {
        return interactor.save(request.name(), request.values());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable long id) {
        interactor.delete(id);
        return ResponseEntity.noContent().build();
    }
}
