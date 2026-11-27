package ch.Elodin.RealmQuill.slices.npc.adapter.web;

import ch.Elodin.RealmQuill.slices.npc.adapter.mapper.NpcMapper;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Subclass;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcQueryInteractor;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcWriteInteractor;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcFilterRequest;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcWriteDTO;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.response.NpcReadDTO;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.List;

@RestController
@RequestMapping("/api/npcs")
public class NpcController {

    private static final Logger LOG = LoggerFactory.getLogger(NpcController.class);

    private final NpcQueryInteractor npcQueryInteractor;
    private final NpcWriteInteractor npcWriteInteractor;
    private final NpcMapper npcMapper;

    public NpcController(NpcQueryInteractor npcQueryInteractor, NpcWriteInteractor npcWriteInteractor,
                         NpcMapper npcMapper) {
        this.npcQueryInteractor = npcQueryInteractor;
        this.npcWriteInteractor = npcWriteInteractor;
        this.npcMapper = npcMapper;
    }

    @GetMapping("/dto")
    public List<NpcReadDTO> getAllAsDTO() {
        return npcMapper.toReadDTOs(npcQueryInteractor.getAll());
    }

    @GetMapping("/dto/filter")
    public List<NpcReadDTO> getFilteredNpcs(NpcFilterRequest filter) {
        return npcMapper.toReadDTOs(npcQueryInteractor.getFiltered(filter));
    }

    @GetMapping("/{id}")
    public NpcReadDTO getNpcById(@PathVariable int id) {
        return npcMapper.toReadDTO(npcQueryInteractor.getById(id));
    }

    @GetMapping("/byClan/{clanId}")
    public List<NpcReadDTO> getNpcByClanId(@PathVariable int clanId) {
        return npcMapper.toReadDTOs(npcQueryInteractor.getByClan(clanId));
    }

    @GetMapping("/byCampaign/{campaignId}")
    public List<NpcReadDTO> getNpcByCampaignId(@PathVariable int campaignId) {
        return npcMapper.toReadDTOs(npcQueryInteractor.getByCampaign(campaignId));
    }

    @GetMapping("/races/names")
    public List<String> getAllRaceNames() {
        return npcQueryInteractor.getRaceNames();
    }

    @GetMapping("/subclasses/names")
    public List<String> getAllSubclassNames() {
        return npcQueryInteractor.getSubclassNames();
    }

    @GetMapping("/subclasses/names/byClass")
    public List<String> getSubclassNamesByClass(@RequestParam(required = false) String npcClass) {
        return npcQueryInteractor.getSubclassNamesByClass(npcClass);
    }

    @GetMapping("/subclasses/byClass/{classId}")
    public List<Subclass> getSubclassesByClassId(@PathVariable int classId) {
        return npcQueryInteractor.getSubclassesByClassId(classId);
    }

    @GetMapping("/clans/names")
    public List<String> getAllClanNames() {
        return npcQueryInteractor.getClanNames();
    }

    @GetMapping("/clanpositions/names")
    public List<String> getAllClanPositionNames() {
        return npcQueryInteractor.getClanPositionNames();
    }

    @GetMapping("/classes/names")
    public List<String> getAllClassNames() {
        return npcQueryInteractor.getClassNames();
    }

    @PostMapping
    public ResponseEntity<?> createNpc(@RequestBody NpcWriteDTO dto) {
        try {
            npcWriteInteractor.createNpc(dto);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            LOG.error("Fehler beim Erstellen des NPCs: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().body("Fehler: " + e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateNpcNotes(@PathVariable int id, @RequestBody NpcReadDTO dto) {
        npcWriteInteractor.updateNotes(id, dto.getNotes());
        return ResponseEntity.ok().build();
    }

    @PutMapping("/updateClanPosition/{id}")
    public ResponseEntity<?> updateNpcClanPosition(@PathVariable int id, @RequestBody NpcReadDTO dto) {
        npcWriteInteractor.updateClanPosition(id, dto.getClanPosition());
        return ResponseEntity.ok().build();
    }

    @PutMapping("/updateClan/{id}")
    public ResponseEntity<?> updateNpcClan(@PathVariable int id, @RequestBody NpcReadDTO dto) {
        npcWriteInteractor.assignClan(id, dto.getClan());
        return ResponseEntity.ok().build();
    }
}
