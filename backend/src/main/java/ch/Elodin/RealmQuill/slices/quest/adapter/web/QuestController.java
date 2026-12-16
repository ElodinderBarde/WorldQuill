package ch.Elodin.RealmQuill.slices.quest.adapter.web;

import ch.Elodin.RealmQuill.core.usecase.lookup.LookupInteractor;
import ch.Elodin.RealmQuill.core.usecase.lookup.LookupInteractorFactory;
import ch.Elodin.RealmQuill.core.usecase.model.request.NotesUpdateDTO;
import ch.Elodin.RealmQuill.slices.quest.adapter.mapper.QuestMapper;
import ch.Elodin.RealmQuill.slices.quest.entity.Quest;
import ch.Elodin.RealmQuill.slices.quest.usecase.QuestInteractor;
import ch.Elodin.RealmQuill.slices.quest.usecase.model.request.QuestCreateDTO;
import ch.Elodin.RealmQuill.slices.quest.usecase.model.response.QuestDto;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Not a LookupController: POST / takes a QuestCreateDTO, not a raw Quest entity.
 * GET /{id} and GET /random use the generic lookup interactor (composition instead of inheritance).
 * All read endpoints return QuestDto.
 */
@RestController
@RequestMapping("/api/quests")
public class QuestController {

    private final LookupInteractor<Quest, Integer> questLookup;
    private final QuestInteractor questInteractor;
    private final QuestMapper questMapper;

    public QuestController(LookupInteractorFactory lookups, QuestInteractor questInteractor, QuestMapper questMapper) {
        this.questLookup = lookups.forType(Quest.class);
        this.questInteractor = questInteractor;
        this.questMapper = questMapper;
    }

    @GetMapping
    public List<QuestDto> getAll() {
        return questMapper.toDtos(questInteractor.getAll());
    }

    @GetMapping("/active")
    public ResponseEntity<List<QuestDto>> getActive() {
        return ResponseEntity.ok(questMapper.toDtos(questInteractor.getActive()));
    }

    @GetMapping("/random")
    public ResponseEntity<QuestDto> getRandom() {
        return ResponseEntity.of(questLookup.findRandom().map(questMapper::toDto));
    }

    @GetMapping("/{id}")
    public ResponseEntity<QuestDto> getById(@PathVariable int id) {
        return ResponseEntity.of(questLookup.findById(id).map(questMapper::toDto));
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody QuestCreateDTO dto) {
        questInteractor.create(dto);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/{id}")
    public ResponseEntity<QuestDto> update(@PathVariable("id") int id, @RequestBody QuestCreateDTO dto) {
        return ResponseEntity.ok(questMapper.toDto(questInteractor.update(id, dto)));
    }

    @PutMapping("/{id}/notes")
    public ResponseEntity<?> updateNotes(@PathVariable("id") int id, @RequestBody NotesUpdateDTO dto) {
        questInteractor.updateNotes(id, dto.notes());
        return ResponseEntity.ok().build();
    }

    @PutMapping("/{id}/complete")
    public ResponseEntity<?> complete(@PathVariable("id") int id) {
        questInteractor.complete(id);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/{id}/reopen")
    public ResponseEntity<?> reopen(@PathVariable("id") int id) {
        questInteractor.reopen(id);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/{id}/active")
    public ResponseEntity<Void> setActive(@PathVariable("id") int id, @RequestBody Map<String, Boolean> body) {
        questInteractor.setActive(id, body.get("active"));
        return ResponseEntity.ok().build();
    }

    /** Body {"posted": true}: posts the quest on the notice board of its place. */
    @PutMapping("/{id}/posted")
    public ResponseEntity<Void> setPosted(@PathVariable("id") int id, @RequestBody Map<String, Boolean> body) {
        questInteractor.setPosted(id, Boolean.TRUE.equals(body.get("posted")));
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable int id) {
        questInteractor.delete(id);
        return ResponseEntity.noContent().build();
    }
}
