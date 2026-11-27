package ch.Elodin.RealmQuill.slices.npc.adapter.web;

import ch.Elodin.RealmQuill.slices.npc.usecase.NpcWriteInteractor;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcWriteDTO;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/npcs/write")
public class NpcWriteController {

    private final NpcWriteInteractor npcWriteInteractor;

    public NpcWriteController(NpcWriteInteractor npcWriteInteractor) {
        this.npcWriteInteractor = npcWriteInteractor;
    }

    @PostMapping
    public ResponseEntity<?> createNpc(@RequestBody NpcWriteDTO dto) {
        npcWriteInteractor.createNpc(dto);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateNpc(@PathVariable int id, @RequestBody NpcWriteDTO dto) {
        npcWriteInteractor.updateNpc(id, dto);
        return ResponseEntity.ok().build();
    }
}
