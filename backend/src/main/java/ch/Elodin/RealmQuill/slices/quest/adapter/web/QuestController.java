package ch.Elodin.RealmQuill.slices.quest.adapter.web;

import ch.Elodin.RealmQuill.core.adapter.web.LookupController;
import ch.Elodin.RealmQuill.core.usecase.lookup.LookupInteractorFactory;
import ch.Elodin.RealmQuill.slices.quest.adapter.mapper.QuestMapper;
import ch.Elodin.RealmQuill.slices.quest.entity.Quest;
import ch.Elodin.RealmQuill.slices.quest.usecase.QuestInteractor;
import ch.Elodin.RealmQuill.slices.quest.usecase.model.request.QuestCreateDTO;
import ch.Elodin.RealmQuill.slices.quest.usecase.model.response.QuestDto;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/** GET /, GET /{id}, GET /random and POST / come from {@link LookupController}. */
@RestController
@RequestMapping("/api/quest")
public class QuestController extends LookupController<Quest, Integer> {

    private final QuestInteractor questInteractor;
    private final QuestMapper questMapper;

    public QuestController(LookupInteractorFactory lookups, QuestInteractor questInteractor, QuestMapper questMapper) {
        super(lookups.forType(Quest.class));
        this.questInteractor = questInteractor;
        this.questMapper = questMapper;
    }

    @GetMapping("/all")
    public List<Quest> findAll() {
        return questInteractor.getAll();
    }

    @GetMapping("/active")
    public ResponseEntity<List<QuestDto>> getActive() {
        return ResponseEntity.ok(questMapper.toDtos(questInteractor.getActive()));
    }

    @PostMapping("/create")
    public ResponseEntity<?> create(@RequestBody QuestCreateDTO dto) {
        questInteractor.create(dto);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/{id}/notes")
    public ResponseEntity<?> updateNotes(@PathVariable("id") int id, @RequestBody Map<String, String> body) {
        questInteractor.updateNotes(id, body.get("notes"));
        return ResponseEntity.ok().build();
    }

    @PutMapping("/{id}/complete")
    public ResponseEntity<?> complete(@PathVariable("id") int id) {
        questInteractor.complete(id);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/{id}/incomplete")
    public ResponseEntity<?> incomplete(@PathVariable("id") int id) {
        questInteractor.reopen(id);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/{id}/active")
    public ResponseEntity<Void> setActive(@PathVariable("id") int id, @RequestBody Map<String, Boolean> body) {
        questInteractor.setActive(id, body.get("active"));
        return ResponseEntity.ok().build();
    }
}
