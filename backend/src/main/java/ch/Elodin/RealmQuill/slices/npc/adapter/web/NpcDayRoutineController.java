package ch.Elodin.RealmQuill.slices.npc.adapter.web;

import ch.Elodin.RealmQuill.slices.npc.usecase.NpcDayRoutineInteractor;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcDayLocationRequest;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.response.NpcDayLocationDTO;
import ch.Elodin.RealmQuill.slices.world.entity.TimeOfDay;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Daily routine of an NPC: place per time of day. */
@RestController
@RequestMapping("/api/npcs/{npcId}/day-routine")
public class NpcDayRoutineController {

    private final NpcDayRoutineInteractor routine;

    public NpcDayRoutineController(NpcDayRoutineInteractor routine) {
        this.routine = routine;
    }

    @GetMapping
    public List<NpcDayLocationDTO> routine(@PathVariable int npcId) {
        return routine.routine(npcId);
    }

    @PutMapping("/{timeOfDay}")
    public NpcDayLocationDTO set(@PathVariable int npcId, @PathVariable TimeOfDay timeOfDay,
                                 @RequestBody NpcDayLocationRequest request) {
        return routine.set(npcId, timeOfDay, request);
    }
}
