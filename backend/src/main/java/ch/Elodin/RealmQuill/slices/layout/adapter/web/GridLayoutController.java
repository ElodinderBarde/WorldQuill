package ch.Elodin.RealmQuill.slices.layout.adapter.web;

import ch.Elodin.RealmQuill.slices.layout.entity.GridPosition;
import ch.Elodin.RealmQuill.slices.layout.entity.LayoutPage;
import ch.Elodin.RealmQuill.slices.layout.usecase.GridLayoutInteractor;
import ch.Elodin.RealmQuill.slices.layout.usecase.model.GridLayoutDTO;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Grid layout of a page per user (in the database, not in a cookie). */
@RestController
@RequestMapping("/api/layouts")
public class GridLayoutController {

    private final GridLayoutInteractor layouts;

    public GridLayoutController(GridLayoutInteractor layouts) {
        this.layouts = layouts;
    }

    @GetMapping("/{page}")
    public GridLayoutDTO layout(@PathVariable LayoutPage page) {
        return layouts.layout(page);
    }

    /** Body: [{ id, x, y, w, h }] in grid units. */
    @PutMapping("/{page}")
    public GridLayoutDTO save(@PathVariable LayoutPage page, @RequestBody List<GridPosition> positions) {
        return layouts.save(page, positions);
    }

    @DeleteMapping("/{page}")
    public ResponseEntity<Void> reset(@PathVariable LayoutPage page) {
        layouts.reset(page);
        return ResponseEntity.noContent().build();
    }
}
