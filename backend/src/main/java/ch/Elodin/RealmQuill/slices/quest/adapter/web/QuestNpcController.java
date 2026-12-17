package ch.Elodin.RealmQuill.slices.quest.adapter.web;

import ch.Elodin.RealmQuill.slices.quest.adapter.mapper.QuestNpcMapper;
import ch.Elodin.RealmQuill.slices.quest.usecase.QuestNpcInteractor;
import ch.Elodin.RealmQuill.slices.quest.usecase.model.response.QuestNpcDto;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/quest-npcs")
public class QuestNpcController {

    private final QuestNpcInteractor questNpcInteractor;
    private final QuestNpcMapper questNpcMapper;

    public QuestNpcController(QuestNpcInteractor questNpcInteractor, QuestNpcMapper questNpcMapper) {
        this.questNpcInteractor = questNpcInteractor;
        this.questNpcMapper = questNpcMapper;
    }

    @GetMapping
    public List<QuestNpcDto> getAll() {
        return questNpcMapper.toDtos(questNpcInteractor.getAll());
    }

    @GetMapping("/by-quest/{id}")
    public List<QuestNpcDto> getByQuest(@PathVariable int id) {
        return questNpcMapper.toDtos(questNpcInteractor.getByQuest(id));
    }

    @GetMapping("/by-npc/{id}")
    public List<QuestNpcDto> getByNpc(@PathVariable int id) {
        return questNpcMapper.toDtos(questNpcInteractor.getByNpc(id));
    }

    /** Adds an NPC to a quest. 409: the NPC is in the quest already. */
    @PostMapping
    public QuestNpcDto add(@RequestBody QuestNpcRequest request) {
        return questNpcMapper.toDto(questNpcInteractor.add(request.questId(), request.npcId(), request.function()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> remove(@PathVariable int id) {
        questNpcInteractor.remove(id);
        return ResponseEntity.noContent().build();
    }

    public record QuestNpcRequest(int questId, int npcId, String function) {
    }
}
