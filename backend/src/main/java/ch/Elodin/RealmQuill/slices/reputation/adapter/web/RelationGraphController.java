package ch.Elodin.RealmQuill.slices.reputation.adapter.web;

import ch.Elodin.RealmQuill.slices.reputation.usecase.RelationGraphLayoutInteractor;
import ch.Elodin.RealmQuill.slices.reputation.usecase.model.RelationGraphPositionDTO;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Node positions of the relation graph, per user. */
@RestController
@RequestMapping("/api/relation-graph/positions")
public class RelationGraphController {

    private final RelationGraphLayoutInteractor layout;

    public RelationGraphController(RelationGraphLayoutInteractor layout) {
        this.layout = layout;
    }

    @GetMapping
    public List<RelationGraphPositionDTO> positions() {
        return layout.positions();
    }

    @PutMapping
    public RelationGraphPositionDTO place(@RequestBody RelationGraphPositionDTO request) {
        return layout.place(request);
    }

    @DeleteMapping
    public ResponseEntity<Void> reset() {
        layout.reset();
        return ResponseEntity.noContent().build();
    }
}
