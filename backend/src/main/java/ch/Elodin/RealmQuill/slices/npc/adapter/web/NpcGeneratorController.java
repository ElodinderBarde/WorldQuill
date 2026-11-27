package ch.Elodin.RealmQuill.slices.npc.adapter.web;

import ch.Elodin.RealmQuill.slices.npc.adapter.mapper.NpcMapper;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcGeneratorInteractor;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcQueryInteractor;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcPreviewRequest;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.response.NpcProfile;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.response.NpcReadDTO;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/npc-generator")
public class NpcGeneratorController {

    private final NpcGeneratorInteractor generatorInteractor;
    private final NpcQueryInteractor npcQueryInteractor;
    private final NpcMapper npcMapper;

    public NpcGeneratorController(NpcGeneratorInteractor generatorInteractor, NpcQueryInteractor npcQueryInteractor,
                                  NpcMapper npcMapper) {
        this.generatorInteractor = generatorInteractor;
        this.npcQueryInteractor = npcQueryInteractor;
        this.npcMapper = npcMapper;
    }

    // Reloads the saved NPC, so the response does not touch lazy relations of the generated object.
    @PostMapping("/generate")
    public ResponseEntity<NpcReadDTO> generateAndSave() {
        final Npc saved = generatorInteractor.generateAndSave();
        return ResponseEntity.ok(npcMapper.toReadDTO(npcQueryInteractor.getById(saved.getNpc_ID())));
    }

    @PostMapping("/preview")
    public ResponseEntity<NpcReadDTO> preview(@RequestBody NpcPreviewRequest request) {
        final Npc npc = generatorInteractor.generatePreviewNpc(request);
        return ResponseEntity.ok(npcMapper.toReadDTO(new NpcProfile(npc, null)));
    }
}
